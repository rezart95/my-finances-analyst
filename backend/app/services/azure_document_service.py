"""
Azure Document Intelligence service for extracting transaction data.

This service handles communication with Azure's Document Intelligence API
to analyze bank statements and extract structured transaction data.
"""

import os
import logging
from azure.core.credentials import AzureKeyCredential
from azure.ai.documentintelligence import DocumentIntelligenceClient
from dotenv import load_dotenv
import asyncio
import time
from concurrent.futures import ThreadPoolExecutor

# Configure Azure logging to be less verbose
logging.getLogger("azure.core.pipeline.policies.http_logging_policy").setLevel(logging.WARNING)
logging.getLogger("azure").setLevel(logging.WARNING)

# Global API call counter
api_call_counter = 0

RATE_LIMIT_DELAY = 0.6  # 0.6s between calls to stay under 100/min
CONCURRENT_LIMIT = 4  # Max concurrent API calls

class AzureDocumentService:
    """
    Service for interacting with Azure Document Intelligence.

    Handles authentication, document analysis, and transaction extraction
    from PDF bank statements.

    Attributes:
        client: Azure Document Intelligence client instance.
        field_identifiers: Mapping of field labels to model field names.
        executor: Thread pool for async operations.
    """

    def __init__(self):
        """
        Initialize the Azure Document Service.

        Loads credentials from environment variables and sets up the client.
        Raises ValueError if credentials are missing.
        """
        load_dotenv()
        
        endpoint = os.getenv("AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT")
        key = os.getenv("AZURE_DOCUMENT_INTELLIGENCE_KEY")
        
        if not endpoint or not key:
            raise ValueError("Azure Document Intelligence credentials not found")
        
        self.client = DocumentIntelligenceClient(
            endpoint=endpoint,
            credential=AzureKeyCredential(key)
        )
        self.field_identifiers = {
            "Transaction type": "transaction_type",
            "Daily transaction number": "daily_transaction_number", 
            "Transaction date": "transaction_date",
            "Effective date": "effective_date",
            "Source account": "source_account",
            "Amount posted": "amount_posted",
            "Card number": "card_number",
            "Card Holder": "card_holder",
            "Description": "description",
            "Amount": "amount",
            "Originator": "originator",
            "Payer": "payer",
            "Transaction amount": "transaction_amount",
            "Beneficiary": "beneficiary",
            "Beneficiary bank": "beneficiary_bank",
            "Destination account": "destination_account",
            "Transaction location": "transaction_location"
        }
        self.executor = ThreadPoolExecutor(max_workers=4)
        self.semaphore = asyncio.Semaphore(CONCURRENT_LIMIT)
        self.last_call_time = 0

    
    async def extract_transactions_async(self, file_path: str = None, file_bytes: bytes = None, sync: bool = False, filename: str = None) -> list:
        """
        Extract transactions from a document.

        Args:
            file_path: Path to the PDF file to analyze (optional if file_bytes provided).
            file_bytes: Raw bytes of the PDF file (optional if file_path provided).
            sync: If True, run synchronously.
            filename: Original filename for better logging.

        Returns:
            List of dictionaries representing extracted transactions.
        """
        if not file_path and not file_bytes:
            raise ValueError("Either file_path or file_bytes must be provided")
            
        if sync:
            return self._extract_transactions_sync(file_path, file_bytes, filename)
        
        async with self.semaphore:
            # Enforce rate limit
            elapsed = time.time() - self.last_call_time
            if elapsed < RATE_LIMIT_DELAY:
                await asyncio.sleep(RATE_LIMIT_DELAY - elapsed)
            self.last_call_time = time.time()
            
            loop = asyncio.get_event_loop()
            return await loop.run_in_executor(self.executor, self._extract_transactions_sync, file_path, file_bytes, filename)

    

    def _extract_transactions_sync(self, file_path: str = None, file_bytes: bytes = None, filename: str = None) -> list:
        """
        Core synchronous extraction logic.

        Args:
            file_path: Path to the PDF file (optional if file_bytes provided).
            file_bytes: Raw bytes of the PDF file (optional if file_path provided).

        Returns:
            List of transaction dictionaries.
        """
        global api_call_counter
        start_time = time.time()

        try:
            if file_bytes:
                # Use bytes directly
                poller = self.client.begin_analyze_document("prebuilt-layout", file_bytes)
            else:
                # Use file path
                with open(file_path, "rb") as document_file:
                    poller = self.client.begin_analyze_document("prebuilt-layout", document_file)
                    
            # Display filename if available, otherwise show generic message
            file_display = f" for {filename}" if filename else ""
            print(f"⏳ [API Call #{api_call_counter + 1}] Waiting for Azure analysis{file_display}...")
            invoices = poller.result()

            api_call_counter += 1
            api_time = time.time() - start_time
            print(f"✅ [API Call #{api_call_counter}] Completed{file_display} in {round(api_time, 2)}s")
        except Exception as e:
            print(f"❌ Azure API error for {filename}: {str(e)}")
            raise
        
        document_lines = [
            text_line for page in invoices.pages
            for text_line in page.lines
        ]

        transactions = []
        current_transaction = {field_name: None for field_name in self.field_identifiers.values()}
        last_transaction_type = None
        last_daily_transaction_number = None

        for line_index, current_line in enumerate(document_lines):
            line_text = current_line.content.strip()
            if "Transaction date" in line_text and line_index + 1 < len(document_lines):
                transactions, current_transaction = self._handle_new_transaction(
                    document_lines, line_index, current_transaction, 
                    last_transaction_type, last_daily_transaction_number, transactions
                )
            # Extract all other fields
            for label, field_name in self.field_identifiers.items():
                if label in ("Transaction date", "Transaction type", "Daily transaction number"):
                    continue  # already handled
                if label in line_text and line_index + 1 < len(document_lines):
                    if field_name == "description":
                        current_transaction[field_name] = self._extract_description(line_index, document_lines)
                    else:
                        field_value = document_lines[line_index + 1].content.strip()
                        current_transaction[field_name] = field_value
            # Also handle transaction type and daily transaction number
            if "Transaction type" in line_text and line_index + 1 < len(document_lines):
                last_transaction_type = document_lines[line_index + 1].content.strip()
                current_transaction["transaction_type"] = last_transaction_type
            if "Daily transaction number" in line_text and line_index + 1 < len(document_lines):
                last_daily_transaction_number = document_lines[line_index + 1].content.strip()
                current_transaction["daily_transaction_number"] = last_daily_transaction_number

        # Add the last transaction if it has a date
        if current_transaction["transaction_date"] is not None:
            transactions.append(current_transaction)

        return transactions
    

    def _parse_transaction_line(self, line_text: str, line_index: int, document_lines: list, 
                               current_transaction: dict, last_transaction_type: str, 
                               last_daily_transaction_number: str, transactions: list) -> list:
        """
        Parse a single line for transaction fields.

        Args:
            line_text: Text of the current line.
            line_index: Index of the line.
            document_lines: All lines in the document.
            current_transaction: Current transaction dict.
            last_transaction_type: Buffered transaction type.
            last_daily_transaction_number: Buffered daily number.
            transactions: List of transactions to modify.

        Returns:
            Updated transactions list.
        """
        # Handle transaction type buffering
        if "Transaction type" in line_text and line_index + 1 < len(document_lines):
            last_transaction_type = document_lines[line_index + 1].content.strip()
            current_transaction["transaction_type"] = last_transaction_type

        # Handle daily transaction number buffering
        if "Daily transaction number" in line_text and line_index + 1 < len(document_lines):
            last_daily_transaction_number = document_lines[line_index + 1].content.strip()
            current_transaction["daily_transaction_number"] = last_daily_transaction_number

        # Handle new transaction
        if "Transaction date" in line_text and line_index + 1 < len(document_lines):
            transactions = self._handle_new_transaction(
                document_lines, line_index, current_transaction, 
                last_transaction_type, last_daily_transaction_number, transactions
            )
        
        # Handle other fields
        for field_label, field_name in self.field_identifiers.items():
            if field_label in ("Transaction date", "Transaction type", "Daily transaction number"):
                continue
            
            if field_label in line_text and line_index + 1 < len(document_lines):
                if field_name == "description":
                    current_transaction[field_name] = self._extract_description(line_index, document_lines)
                else:
                    field_value = document_lines[line_index + 1].content.strip()
                    current_transaction[field_name] = field_value
    
        return transactions

    def _handle_new_transaction(self, document_lines: list, line_index: int, current_transaction: dict, 
                               last_transaction_type: str, last_daily_transaction_number: str, transactions: list) -> list:
        """
        Handle starting a new transaction.

        Args:
            document_lines: All lines.
            line_index: Current index.
            current_transaction: Current transaction dict.
            last_transaction_type: Buffered type.
            last_daily_transaction_number: Buffered number.
            transactions: List to append to.

        Returns:
            Updated transactions list.
        """
        if current_transaction["transaction_date"] is not None:
            transactions.append(current_transaction)
            current_transaction = {field_name: None for field_name in self.field_identifiers.values()}

        if last_transaction_type:
            current_transaction["transaction_type"] = last_transaction_type
        if last_daily_transaction_number:
            current_transaction["daily_transaction_number"] = last_daily_transaction_number

        field_value = document_lines[line_index + 1].content.strip()
        current_transaction["transaction_date"] = field_value

        return transactions, current_transaction

    def _extract_description(self, line_index: int, document_lines: list) -> str:
        """
        Extract multi-line description.

        Args:
            line_index: Starting index.
            document_lines: All lines.

        Returns:
            Description string.
        """
        description_parts = []
        next_index = line_index + 1
        while next_index < len(document_lines) and len(description_parts) < 3:
            candidate_text = document_lines[next_index].content.strip()
            if any(candidate_text.startswith(other_label) for other_label in self.field_identifiers if other_label != "Description"):
                break  # Added: Exit if it matches another field
            description_parts.append(candidate_text)
            next_index += 1
        return " ".join(description_parts)
