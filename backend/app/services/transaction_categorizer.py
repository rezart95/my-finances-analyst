import os
import re
import json
from typing import Dict, List, Optional
from datetime import datetime
import openai
from sqlalchemy.orm import Session
from app.models.database import SessionLocal
from app.models.statement_curated import CuratedStatement

class TransactionCategorizer:
    def __init__(self):
        # Initialize OpenAI client
        openai.api_key = os.getenv("OPENAI_API_KEY", "")

        # Define category mappings with keywords - based on your actual data
        self.category_mappings = {
            "Fast Food": [
                "mcdonalds", "kfc"
            ],
            "Groceries": [
                "zabka", "sklep szulbborska", "spolem", "miedzy bulkami"
            ],
            "Travel": [
                "wizz air", "flixbus", "welcome airport"
            ],
            "Dining": [
                "bar wne uw labmasters", "gosciniec", "piekarnie lubaszka",
                "piekarnia k. i a. ci"
            ],
            "Electronics": [
                "media markt"
            ],
            "Banking": [
                "opłata za wydanie zaświadczenia", "prowizja-transakcja karta"
            ],
            "Government": [
                "zus", "external transfer zus"
            ],
            "Income": [
                "jana pawła ii"
            ],
            "Mobile": [
                "doladowania.play.pl"
            ],
            "Services": [
                "fhg manekin radoszaw kowarszaw"  # Business/personal services
            ],
            "Other": []  # Catch-all category
        }

        # Create reverse mapping for quick lookup
        self.keyword_to_category = {}
        for category, keywords in self.category_mappings.items():
            for keyword in keywords:
                self.keyword_to_category[keyword.lower()] = category

    def categorize_transaction(self, description: str, transaction_type: str = None) -> str:
        """
        Categorize a transaction based on its description and type.
        Uses keyword matching first, then falls back to AI if available.
        """
        if not description:
            return "Other"

        # Clean the description
        clean_desc = description.lower().strip()

        # First, try keyword matching
        category = self._categorize_by_keywords(clean_desc)
        if category != "Other":
            return category

        # If keyword matching fails and we have OpenAI API key, try AI categorization
        if openai.api_key:
            try:
                return self._categorize_by_ai(clean_desc, transaction_type)
            except Exception as e:
                print(f"AI categorization failed: {e}")
                return "Other"

        return "Other"

    def _categorize_by_keywords(self, description: str) -> str:
        """Categorize using keyword matching based on your actual transaction data."""
        # Direct keyword matches
        for keyword, category in self.keyword_to_category.items():
            if keyword in description:
                return category

        # Pattern-based matching for your specific data
        if re.search(r'\b(mcdonalds|kfc)\b', description, re.IGNORECASE):
            return "Fast Food"

        if re.search(r'\b(zabka|sklep szulbborska|spolem|miedzy bulkami)\b', description, re.IGNORECASE):
            return "Groceries"

        if re.search(r'\b(wizz air|flixbus|welcome airport)\b', description, re.IGNORECASE):
            return "Travel"

        if re.search(r'\b(bar wne uw|bar|gosciniec|piekarnie|piekarnia)\b', description, re.IGNORECASE):
            return "Dining"

        if re.search(r'\b(media markt)\b', description, re.IGNORECASE):
            return "Electronics"

        if re.search(r'\b(opłata|prowizja)\b', description, re.IGNORECASE):
            return "Banking"

        if re.search(r'\b(zus|external transfer zus)\b', description, re.IGNORECASE):
            return "Government"

        if re.search(r'\b(jana pawła ii)\b', description, re.IGNORECASE):
            return "Income"

        if re.search(r'\b(doladowania\.play\.pl)\b', description, re.IGNORECASE):
            return "Mobile"

        if re.search(r'\b(fhg manekin|radosław kowarszaw)\b', description, re.IGNORECASE):
            return "Services"

        return "Other"

    def _categorize_by_ai(self, description: str, transaction_type: str = None) -> str:
        """Categorize using OpenAI's GPT model."""
        try:
            categories = list(self.category_mappings.keys())

            prompt = f"""
            Categorize this bank transaction description into one of these categories based on your actual transaction data:
            - Fast Food (McDonald's, KFC, etc.)
            - Groceries (Zabka, shops, etc.)
            - Travel (Wizz Air, buses, airports, etc.)
            - Dining (bars, restaurants, bakeries, etc.)
            - Electronics (Media Markt, etc.)
            - Banking (fees, commissions, etc.)
            - Government (ZUS, taxes, etc.)
            - Income (salary, transfers, etc.)
            - Mobile (phone top-ups, etc.)
            - Services (various services)
            - Other (anything else)

            Transaction Description: "{description}"
            Transaction Type: "{transaction_type or 'Unknown'}"

            Return only the category name, nothing else.
            If you're not sure, return "Other".
            """

            client = openai.OpenAI(api_key=openai.api_key)
            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a financial transaction categorizer. Be precise and consistent."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=50,
                temperature=0.1
            )

            ai_category = response.choices[0].message.content.strip()

            # Validate that the AI returned a valid category
            if ai_category in categories:
                return ai_category

            return "Other"

        except Exception as e:
            print(f"AI categorization failed: {e}")
            return "Other"

    def batch_categorize(self, transactions: List[Dict]) -> List[Dict]:
        """Categorize multiple transactions efficiently."""
        categorized = []

        for transaction in transactions:
            description = transaction.get('description', '')
            transaction_type = transaction.get('transaction_type', '')

            category = self.categorize_transaction(description, transaction_type)

            transaction_copy = transaction.copy()
            transaction_copy['category'] = category
            categorized.append(transaction_copy)

        return categorized

    def update_category_mappings(self, new_mappings: Dict[str, List[str]]):
        """Update category mappings with new keywords."""
        self.category_mappings.update(new_mappings)

        # Rebuild reverse mapping
        self.keyword_to_category = {}
        for category, keywords in self.category_mappings.items():
            for keyword in keywords:
                self.keyword_to_category[keyword.lower()] = category

    def get_category_stats(self, transactions: List[Dict]) -> Dict[str, int]:
        """Get statistics about category distribution."""
        stats = {}
        for transaction in transactions:
            category = transaction.get('category', 'Other')
            stats[category] = stats.get(category, 0) + 1
        return stats

# Database integration functions
def categorize_existing_transactions(db: Session = None):
    """Categorize all existing transactions in the database."""
    if db is None:
        db = SessionLocal()

    try:
        # Get all transactions without categories
        transactions = db.query(CuratedStatement).filter(
            CuratedStatement.category.is_(None)
        ).all()

        if not transactions:
            print("No uncategorized transactions found.")
            return

        categorizer = TransactionCategorizer()

        for transaction in transactions:
            category = categorizer.categorize_transaction(
                transaction.description,
                transaction.transaction_type
            )

            # Add category field to the model if it doesn't exist
            if hasattr(transaction, 'category'):
                transaction.category = category

        db.commit()
        print(f"Categorized {len(transactions)} transactions.")

    except Exception as e:
        print(f"Error categorizing transactions: {e}")
        db.rollback()
    finally:
        if db:
            db.close()

def add_category_column_to_database():
    """Add category column to the CuratedStatement table if it doesn't exist."""
    db = SessionLocal()
    try:
        # Check if category column exists
        from sqlalchemy import text
        result = db.execute(text("""
            SELECT COLUMN_NAME
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_NAME = 'millennium_transaction_curated'
            AND COLUMN_NAME = 'category'
        """))

        if not result.fetchone():
            # Add category column
            db.execute(text("""
                ALTER TABLE millennium_transaction_curated
                ADD COLUMN category VARCHAR(50) DEFAULT 'Other'
            """))
            db.commit()
            print("Added category column to database.")
        else:
            print("Category column already exists.")

    except Exception as e:
        print(f"Error adding category column: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    # Example usage
    categorizer = TransactionCategorizer()

    # Test transactions
    test_transactions = [
        {"description": "MCDONALDS", "transaction_type": "PAYMENT CARD TRANSACTION"},
        {"description": "ZABKA Z6860 K", "transaction_type": "PAYMENT CARD TRANSACTION"},
        {"description": "WIZZ AIR", "transaction_type": "PAYMENT CARD TRANSACTION"},
        {"description": "BAR WNE UW LABMASTERS", "transaction_type": "PAYMENT CARD TRANSACTION"},
        {"description": "OPŁATA ZA WYDANIE ZAŚWIADCZENIA", "transaction_type": "FEE"},
    ]

    categorized = categorizer.batch_categorize(test_transactions)

    for transaction in categorized:
        print(f"{transaction['description']} -> {transaction['category']}")

    # Add category column to database
    add_category_column_to_database()

    # Categorize existing transactions
    categorize_existing_transactions()
