import os
import time
import pandas as pd
from datetime import datetime
from pathlib import Path
from .azure_service import AzureDocumentService

class DocumentProcessor:
    def __init__(self):
        self.azure_service = AzureDocumentService()
        self.output_dir = Path("../../saved_files")
        self.output_dir.mkdir(exist_ok=True)
    
    def process_document(self, file_path: str, original_filename: str) -> dict:
        """Process a single document and return results."""
        start_time = time.time()
        
        # Extract transactions using Azure Document Intelligence
        transactions = self.azure_service.extract_transactions(file_path)
        
        # Create DataFrame
        df = pd.DataFrame(transactions)
        
        if df.empty:
            raise ValueError("No transactions found in the document")
        
        # Define the column order from the original code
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
        
        # Reorder columns if they exist
        existing_columns = [col for col in new_column_order if col in df.columns]
        if existing_columns:
            df = df[existing_columns]
        
        # Format column names
        df.columns = df.columns.str.upper().str.replace('_', ' ')
        
        # Generate output filename
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        base_name = Path(original_filename).stem
        output_filename = f"{base_name}_transactions_{timestamp}.csv"
        output_path = self.output_dir / output_filename
        
        # Save to CSV
        df.to_csv(output_path, index=False, encoding='utf-8-sig')
        
        processing_time = time.time() - start_time
        
        return {
            "transaction_count": len(df),
            "output_file": output_filename,
            "processing_time": round(processing_time, 2)
        }
