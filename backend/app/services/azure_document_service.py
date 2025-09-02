import os
from azure.core.credentials import AzureKeyCredential
from azure.ai.documentintelligence import DocumentIntelligenceClient
from dotenv import load_dotenv

import asyncio
from concurrent.futures import ThreadPoolExecutor
import time

# Global API call counter
api_call_counter = 0

class AzureDocumentService:
    def __init__(self):
        load_dotenv()
        endpoint = os.getenv("AZURE_FORM_RECOGNIZER_ENDPOINT_ANNA")
        key = os.getenv("AZURE_FORM_RECOGNIZER_KEY_ANNA")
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

    async def extract_transactions(self, file_path: str) -> list:
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(self.executor, self._extract_transactions_sync, file_path)

    def extract_transactions_sync(self, file_path: str) -> list:
        """Public synchronous version for safer processing."""
        return self._extract_transactions_sync(file_path)

    def _extract_transactions_sync(self, file_path: str) -> list:
        global api_call_counter

        print(f"🔄 [API Call #{api_call_counter + 1}] Starting Azure Document Intelligence analysis...")
        start_time = time.time()

        with open(file_path, "rb") as document_file:
            poller = self.client.begin_analyze_document(
                "prebuilt-invoice",
                document_file
            )

            print(f"⏳ [API Call #{api_call_counter + 1}] Waiting for Azure analysis...")
            invoices = poller.result()

            # Increment counter after successful API call
            api_call_counter += 1
            api_time = time.time() - start_time

            print(f"✅ [API Call #{api_call_counter}] Completed in {round(api_time, 2)}s")
            print(f"📊 Total API calls made: {api_call_counter}")

        document_lines = [
            text_line for page in invoices.pages
            for text_line in page.lines
        ]

        transactions = []
        current_transaction = {field_name: None for field_name in self.field_identifiers.values()}

        # Buffers for fields that may not be repeated for every transaction
        last_transaction_type = None
        last_daily_transaction_number = None

        for line_index, current_line in enumerate(document_lines):
            current_text = current_line.content.strip()

            # Buffer and assign transaction type and daily transaction number if found
            if "Transaction type" in current_text and line_index + 1 < len(document_lines):
                last_transaction_type = document_lines[line_index + 1].content.strip()
                current_transaction["transaction_type"] = last_transaction_type

            if "Daily transaction number" in current_text and line_index + 1 < len(document_lines):
                last_daily_transaction_number = document_lines[line_index + 1].content.strip()
                current_transaction["daily_transaction_number"] = last_daily_transaction_number

            # If we see a new 'Transaction date', start a new transaction
            if "Transaction date" in current_text and line_index + 1 < len(document_lines):
                # Save previous transaction if it has a date
                if current_transaction["transaction_date"] is not None:
                    transactions.append(current_transaction)
                    current_transaction = {field_name: None for field_name in self.field_identifiers.values()}

                # Always assign the latest buffered values to the new transaction
                if last_transaction_type is not None:
                    current_transaction["transaction_type"] = last_transaction_type
                if last_daily_transaction_number is not None:
                    current_transaction["daily_transaction_number"] = last_daily_transaction_number

                # Assign the new transaction date
                field_value = document_lines[line_index + 1].content.strip()
                current_transaction["transaction_date"] = field_value
                continue

            # For all other fields, assign if found
            for field_label, field_name in self.field_identifiers.items():
                if field_label in ("Transaction date", "Transaction type", "Daily transaction number"):
                    continue  # already handled above
                if field_label in current_text and line_index + 1 < len(document_lines):
                    if field_name == "description":
                        if current_transaction[field_name]:
                            continue
                        description_parts = []
                        next_index = line_index + 1
                        while (
                            next_index < len(document_lines) and
                            len(description_parts) < 3
                        ):
                            candidate_text = document_lines[next_index].content.strip()
                            if any(
                                candidate_text.startswith(other_label)
                                for other_label in self.field_identifiers
                                if other_label != "Description"
                            ):
                                break
                            description_parts.append(candidate_text)
                            next_index += 1
                        current_transaction[field_name] = " ".join(description_parts)
                    else:
                        field_value = document_lines[line_index + 1].content.strip()
                        current_transaction[field_name] = field_value

        # Add the last transaction if it has a date
        if current_transaction["transaction_date"] is not None:
            transactions.append(current_transaction)

        return transactions
