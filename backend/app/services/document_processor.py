"""
Document processor service for handling file uploads and processing.

This service manages the end-to-end processing of uploaded documents,
including temporary file handling, progress tracking, and result aggregation.
"""
import os
import time
import pandas as pd
from datetime import datetime
from pathlib import Path
from .azure_document_service import AzureDocumentService

class DocumentProcessor:
    """
    Service for processing uploaded documents.

    Handles file validation, processing via Azure service, and result compilation.
    Tracks progress for multi-file uploads.
    """

    def __init__(self):
        """Initialize the document processor with Azure service."""
        self.azure_service = AzureDocumentService()
        self.output_dir = Path("../../saved_files")
        self.output_dir.mkdir(parents=True, exist_ok=True)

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
        
        if sync:
            # Synchronous processing
            transactions = self.azure_service._extract_transactions_sync(file_path, file_bytes)
        else:
            # Asynchronous processing (default)
            transactions = await self.azure_service.extract_transactions_async(file_path, file_bytes)
        
        return self._process_and_save_dataframe(transactions, original_filename, start_time)

    def process_document_sync(self, file_path: str, original_filename: str) -> dict:
        """
        Process a document synchronously.

        Args:
            file_path: Path to the PDF file.
            original_filename: Original file name.

        Returns:
            Dict with processing results (transaction count, output file, processing time).
        """
        start_time = time.time()
        
        # Synchronous processing
        transactions = self.azure_service._extract_transactions_sync(file_path)
        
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
            raise ValueError("No transactions found in the document")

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
        base_name = Path(original_filename).stem
        output_filename = f"{base_name}_transactions_{timestamp}.csv"
        output_path = self.output_dir / output_filename
        df.to_csv(output_path, index=False, encoding='utf-8-sig')

        processing_time = time.time() - start_time
        return {
            "transaction_count": len(df),
            "output_file": output_filename,
            "processing_time": round(processing_time, 2)
        }
