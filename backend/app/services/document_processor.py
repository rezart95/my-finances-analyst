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
from PIL import Image
import io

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

    def _convert_image_to_pdf(self, image_bytes: bytes, filename: str) -> bytes:
        """
        Convert image bytes to PDF bytes, correcting EXIF orientation.

        Args:
            image_bytes: Raw image bytes.
            filename: Original filename for format detection.

        Returns:
            PDF bytes.
        """
        try:
            # Open image with PIL
            img = Image.open(io.BytesIO(image_bytes))
            
            # Correct EXIF orientation
            img = self._correct_image_orientation(img)
            
            # Convert to RGB if necessary (for JPEG, PNG, etc.)
            if img.mode in ("RGBA", "LA", "P"):
                img = img.convert("RGB")
            
            # Save as PDF to bytes
            pdf_buffer = io.BytesIO()
            img.save(pdf_buffer, format="PDF")
            pdf_bytes = pdf_buffer.getvalue()
            pdf_buffer.close()
            
            return pdf_bytes
        except Exception as e:
            logger.error(f"Failed to convert image {filename} to PDF: {e}")
            raise ValueError(f"Image conversion failed: {e}")

    def _correct_image_orientation(self, img: Image.Image) -> Image.Image:
        """
        Correct image orientation based on EXIF data.

        Args:
            img: PIL Image object.

        Returns:
            Corrected PIL Image.
        """
        try:
            # Check for EXIF data
            if hasattr(img, '_getexif') and img._getexif() is not None:
                exif = img._getexif()
                orientation = exif.get(274)  # 274 is the EXIF orientation tag
                
                if orientation == 3:
                    img = img.rotate(180, expand=True)
                elif orientation == 6:
                    img = img.rotate(270, expand=True)
                elif orientation == 8:
                    img = img.rotate(90, expand=True)
        except Exception as e:
            logger.warning(f"Could not correct image orientation: {e}")
        
        return img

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
