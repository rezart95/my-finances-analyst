"""
Image processor service for handling image preprocessing and conversion.

This service manages image operations including EXIF orientation correction,
preprocessing for OCR, and conversion to PDF format.
"""
import logging
from pathlib import Path
from io import BytesIO
from PIL import Image, ImageOps
# Image.open(formats=...) only preloads a handful of plugins; register the rest we allow.
from PIL import BmpImagePlugin, JpegImagePlugin, PngImagePlugin, TiffImagePlugin  # noqa: F401

# "JPEG" also covers multi-picture phone photos: the JPEG opener returns them as MPO.
ALLOWED_IMAGE_FORMATS = ["JPEG", "PNG", "BMP", "TIFF"]

logger = logging.getLogger(__name__)

class ImageProcessor:
    """
    Service for processing images before document analysis.

    Handles EXIF orientation correction, image preprocessing, and PDF conversion
    to optimize images for Azure Document Intelligence OCR processing.
    """

    def _correct_image_orientation(self, image: Image.Image) -> Image.Image:
        """
        Apply EXIF orientation correction to an image.
        
        Mobile devices embed EXIF orientation metadata that needs to be applied
        for correct display and OCR processing.
        
        Args:
            image: PIL Image object.
            
        Returns:
            Image with corrected orientation.
        """
        try:
            # exif_transpose automatically applies EXIF orientation and removes the tag
            corrected_image = ImageOps.exif_transpose(image)
            if corrected_image is None:
                # No EXIF orientation data, return original
                return image
            logger.info("Applied EXIF orientation correction")
            return corrected_image
        except Exception as e:
            logger.warning(f"Could not apply EXIF orientation: {e}. Using original image.")
            return image
    
    def _preprocess_image(self, image: Image.Image, filename: str) -> Image.Image:
        """
        Preprocess image for optimal Azure OCR processing.
        
        - Converts to RGB color mode (Azure prefers RGB)
        - Resizes if image is too large (max 50MB after conversion)
        - Normalizes color profile
        
        Args:
            image: PIL Image object.
            filename: Original filename for logging.
            
        Returns:
            Preprocessed image.
        """
        # Convert RGBA/P/L to RGB
        if image.mode in ('RGBA', 'LA', 'P', 'L'):
            logger.info(f"Converting {image.mode} to RGB for {filename}")
            # Create white background for transparency
            if image.mode in ('RGBA', 'LA'):
                background = Image.new('RGB', image.size, (255, 255, 255))
                if image.mode == 'RGBA':
                    background.paste(image, mask=image.split()[3])  # Alpha channel
                else:
                    background.paste(image, mask=image.split()[1])
                image = background
            else:
                image = image.convert('RGB')
        
        # Resize if too large (Azure has size limits)
        max_dimension = 4096  # Azure recommended max dimension
        width, height = image.size
        if width > max_dimension or height > max_dimension:
            ratio = min(max_dimension / width, max_dimension / height)
            new_size = (int(width * ratio), int(height * ratio))
            logger.info(f"Resizing image from {width}x{height} to {new_size[0]}x{new_size[1]}")
            image = image.resize(new_size, Image.Resampling.LANCZOS)
        
        return image
    
    def _convert_image_to_pdf(self, image_bytes: bytes, filename: str) -> bytes:
        """
        Convert image bytes to PDF bytes with EXIF orientation correction.
        
        This method:
        1. Loads the image
        2. Applies EXIF orientation correction (fixes mobile photo rotation)
        3. Preprocesses the image (resize, color normalization)
        4. Converts to PDF format with adaptive compression to meet Azure size limits
        
        Args:
            image_bytes: Raw image bytes.
            filename: Original filename for format detection.
            
        Returns:
            PDF bytes.
        """
        try:
            logger.info(f"Converting image {filename} to PDF with EXIF correction")
            
            # Load image from bytes
            # Only decode the formats a phone photo or scan can be. Without this list
            # Pillow picks a decoder from the file's contents, so a crafted PSD or
            # FITS file renamed to .jpg would reach a decoder we never meant to expose.
            image = Image.open(BytesIO(image_bytes), formats=ALLOWED_IMAGE_FORMATS)
            logger.info(f"Original image: {image.size[0]}x{image.size[1]}, mode={image.mode}, format={image.format}")
            
            # Apply EXIF orientation correction (critical for mobile photos)
            image = self._correct_image_orientation(image)
            
            # Preprocess image for optimal OCR
            image = self._preprocess_image(image, filename)
            
            # Azure Document Intelligence file size limits
            # According to docs: 500 MB for PDF, but in practice smaller is better
            # We'll target max 4MB for safety and faster processing
            max_pdf_size = 4 * 1024 * 1024  # 4MB
            
            # Try converting with different quality settings until we meet size requirement
            quality = 95
            pdf_bytes = None
            
            while quality >= 30:  # Don't go below 30% quality
                pdf_buffer = BytesIO()
                image.save(pdf_buffer, format='PDF', resolution=100.0, quality=quality)
                pdf_bytes = pdf_buffer.getvalue()
                pdf_size_mb = len(pdf_bytes) / (1024 * 1024)
                
                if len(pdf_bytes) <= max_pdf_size:
                    logger.info(f"Successfully converted {filename} to PDF ({len(pdf_bytes)} bytes, {pdf_size_mb:.2f}MB) at quality={quality}")
                    return pdf_bytes
                else:
                    logger.info(f"PDF too large ({pdf_size_mb:.2f}MB) at quality={quality}, reducing quality...")
                    quality -= 15  # Reduce quality in steps
            
            # If still too large, resize the image further
            logger.warning(f"PDF still too large after quality reduction, resizing image further...")
            width, height = image.size
            scale_factor = 0.7  # Reduce dimensions by 30%
            new_size = (int(width * scale_factor), int(height * scale_factor))
            image = image.resize(new_size, Image.Resampling.LANCZOS)
            logger.info(f"Resized image to {new_size[0]}x{new_size[1]} for size reduction")
            
            # Try again with resized image
            pdf_buffer = BytesIO()
            image.save(pdf_buffer, format='PDF', resolution=100.0, quality=70)
            pdf_bytes = pdf_buffer.getvalue()
            pdf_size_mb = len(pdf_bytes) / (1024 * 1024)
            
            logger.info(f"Successfully converted {filename} to PDF ({len(pdf_bytes)} bytes, {pdf_size_mb:.2f}MB) after additional resizing")
            return pdf_bytes
            
        except Exception as e:
            logger.error(f"Failed to convert image {filename} to PDF: {e}")
            raise ValueError(f"Image conversion failed: {e}")

    def _is_image_file(self, filename: str) -> bool:
        """
        Check if filename indicates an image file.

        Args:
            filename: Filename to check.

        Returns:
            True if image, False otherwise.
        """
        image_extensions = {".jpg", ".jpeg", ".png", ".bmp", ".tiff", ".heif", ".heic"}
        return any(filename.lower().endswith(ext) for ext in image_extensions)