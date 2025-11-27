"""
Document processor service for handling file uploads and processing.

This service manages the end-to-end processing of uploaded documents,
including temporary file handling, progress tracking, result aggregation,
and saving raw transactions to the database.
"""
import os
import time
import logging
import pandas as pd
from datetime import datetime
from pathlib import Path
from sqlalchemy.orm import Session
from io import BytesIO
from PIL import Image, ImageOps

from .azure_document_service import AzureDocumentService
from .raw_transaction_service import save_raw_transactions

logger = logging.getLogger(__name__)

class DocumentProcessor:
    """
    Service for processing uploaded documents.

    Handles file validation, processing via Azure service, result compilation,
    and database operations for raw transactions.
    Tracks progress for multi-file uploads.
    """

    def __init__(self):
        """Initialize the document processor with Azure service."""
        self.azure_service = AzureDocumentService()
        self.output_dir = Path(__file__).parent.parent.parent / "saved_files"
        self.output_dir.mkdir(parents=True, exist_ok=True)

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
            image = Image.open(BytesIO(image_bytes))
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

    async def process_document(self, file_path: str = None, original_filename: str = None, file_bytes: bytes = None, sync: bool = False) -> dict:
        """
        Process a document and extract transactions.

        Args:
            file_path: Path to the PDF file (optional if file_bytes provided).
            original_filename: Original file name.
            file_bytes: Raw bytes of the PDF file (optional if file_path provided).
            sync: If True, run synchronously; otherwise, asynchronously.

        Returns:
            Dict with processing results (transaction count, output file, processing time).
        """
        if not file_path and not file_bytes:
            raise ValueError("Either file_path or file_bytes must be provided")
            
        start_time = time.time()
        
        print(f"Processing document: {original_filename}, size: {len(file_bytes) if file_bytes else 'N/A'} bytes")
        
        # Check if it's an image and convert to PDF
        if original_filename and self._is_image_file(original_filename):
            print(f"Converting image {original_filename} to PDF...")
            try:
                file_bytes = self._convert_image_to_pdf(file_bytes, original_filename)
                # Update filename to indicate it's now a PDF
                original_filename = Path(original_filename).stem + ".pdf"
            except Exception as e:
                logger.error(f"Image conversion failed for {original_filename}: {e}")
                raise
        
        if sync:
            # Synchronous processing
            transactions = self.azure_service._extract_transactions_sync(file_path, file_bytes, original_filename)
        else:
            # Asynchronous processing (default)
            # For multi-file, call extract_transactions_async concurrently
            transactions = await self.azure_service.extract_transactions_async(file_path, file_bytes, filename=original_filename)
        
        # NOTE: Transactions are NOT automatically saved to database
        # Users must use the Save button in frontend to save to database
        
        return self._process_and_save_dataframe(transactions, original_filename, start_time)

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

    def process_document_sync(self, file_path: str, original_filename: str, db: Session = None) -> dict:
        """
        Process a document synchronously.

        Args:
            file_path: Path to the PDF file.
            original_filename: Original file name.
            db: Database session for saving raw transactions.

        Returns:
            Dict with processing results (transaction count, output file, processing time).
        """
        start_time = time.time()
        
        # Read file bytes if file_path provided
        file_bytes = None
        if file_path:
            with open(file_path, "rb") as f:
                file_bytes = f.read()
        
        # Check if it's an image and convert to PDF
        if original_filename and self._is_image_file(original_filename):
            print(f"Converting image {original_filename} to PDF...")
            try:
                file_bytes = self._convert_image_to_pdf(file_bytes, original_filename)
                # Update filename to indicate it's now a PDF
                original_filename = Path(original_filename).stem + ".pdf"
            except Exception as e:
                logger.error(f"Image conversion failed for {original_filename}: {e}")
                raise
        
        # Synchronous processing
        transactions = self.azure_service._extract_transactions_sync(None, file_bytes, original_filename)
        
        # Save raw transactions to database if db session provided
        if db and transactions:
            try:
                saved_count = save_raw_transactions(db, transactions)
                print(f"✅ Saved {saved_count} raw transactions to database")
            except Exception as e:
                print(f"⚠️ Warning: Failed to save raw transactions to database: {e}")
        
        return self._process_and_save_dataframe(transactions, original_filename, start_time)

    def _process_and_save_dataframe(self, transactions: list, original_filename: str, start_time: float) -> dict:
        """
        Process transactions into DataFrame and save to CSV.

        Args:
            transactions: List of transaction dicts.
            original_filename: Original file name.
            start_time: Processing start time.

        Returns:
            Dict with results.
        """
        df = pd.DataFrame(transactions)
        if df.empty:
            # Instead of raising error, return empty result for photos that don't extract transactions
            processing_time = time.time() - start_time
            return {
                "transaction_count": 0,
                "output_file": None,
                "processing_time": round(processing_time, 2)
            }

        # Define and reorder columns
        new_column_order = [
            "transaction_date", 
            "effective_date", 
            "transaction_type",
            "beneficiary", 
            "description", 
            "card_number", 
            "card_holder",
            "amount_posted", 
            "transaction_amount", 
            "amount",
            "daily_transaction_number", 
            "source_account", 
            "originator",
            "payer", 
            "beneficiary_bank", 
            "destination_account",
            "transaction_location"
        ]
        existing_columns = [col for col in new_column_order if col in df.columns]
        if existing_columns:
            df = df[existing_columns]

        # Standardize column names 
        df.columns = df.columns.str.upper().str.replace('_', ' ')
        
        # Generate output file
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        base_name = Path(original_filename).stem.replace(' ', '_')
        output_filename = f"{base_name}_transactions_{timestamp}.csv"
        output_path = self.output_dir / output_filename
        df.to_csv(output_path, index=False, encoding='utf-8-sig')

        processing_time = time.time() - start_time
        return {
            "transaction_count": len(df),
            "output_file": output_filename,
            "processing_time": round(processing_time, 2)
        }
