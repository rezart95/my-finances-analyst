import os
import time
import pandas as pd
from datetime import datetime
from pathlib import Path
from .azure_service import AzureDocumentService

import asyncio

class DocumentProcessor:
    def __init__(self):
        self.azure_service = AzureDocumentService()
        self.output_dir = Path("../../saved_files")
        self.output_dir.mkdir(exist_ok=True)

    async def process_document(self, file_path: str, original_filename: str) -> dict:
        start_time = time.time()
        # Extract transactions using Azure Document Intelligence (async)
        transactions = await self.azure_service.extract_transactions(file_path)
        df = pd.DataFrame(transactions)
        if df.empty:
            raise ValueError("No transactions found in the document")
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
        df.columns = df.columns.str.upper().str.replace('_', ' ')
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

    def process_document_sync(self, file_path: str, original_filename: str) -> dict:
        """Synchronous version of process_document for safer processing."""
        start_time = time.time()
        try:
            # Extract transactions using Azure Document Intelligence (synchronous)
            transactions = self.azure_service.extract_transactions_sync(file_path)
            df = pd.DataFrame(transactions)
            if df.empty:
                raise ValueError("No transactions found in the document")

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
            df.columns = df.columns.str.upper().str.replace('_', ' ')
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            base_name = Path(original_filename).stem
            output_filename = f"{base_name}_transactions_{timestamp}.csv"
            output_path = self.output_dir / output_filename
            df.to_csv(output_path, index=False, encoding='utf-8-sig')
            processing_time = time.time() - start_time

            print(f"✓ Successfully processed {original_filename}: {len(df)} transactions in {round(processing_time, 2)}s")

            return {
                "transaction_count": len(df),
                "output_file": output_filename,
                "processing_time": round(processing_time, 2)
            }
        except Exception as e:
            print(f"✗ Error processing {original_filename}: {str(e)}")
            raise
