#!/usr/bin/env python3
"""
Script to update existing curated transactions with enhanced cleaning logic.
This updates descriptions in-place without recreating the table.
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.database import get_db
from app.models.transaction_curated import MillenniumTransactionCurated
from app.models.transaction_raw import MillenniumTransactionRaw
from app.services.transaction_curator import clean_description
from app.services.transaction_categorizer import TransactionCategorizer

def update_existing_descriptions():
    """
    Update existing curated transactions with enhanced cleaning logic
    """
    print("🔄 Starting description cleanup for existing transactions...")
    
    # Get database session
    db = next(get_db())
    
    try:
        # Get all curated transactions
        curated_transactions = db.query(MillenniumTransactionCurated).all()
        total_count = len(curated_transactions)
        print(f"📊 Found {total_count} curated transactions to update")
        
        if total_count == 0:
            print("ℹ️  No transactions found to update")
            return
        
        # Ask for confirmation
        response = input(f"🔧 This will update descriptions for {total_count} transactions. Continue? (y/N): ")
        if response.lower() != 'y':
            print("❌ Operation cancelled")
            return
        
        # Initialize categorizer for potential re-categorization
        categorizer = TransactionCategorizer()
        
        updated_count = 0
        recategorized_count = 0
        
        print("🚀 Processing transactions...")
        
        for i, transaction in enumerate(curated_transactions, 1):
            if i % 100 == 0:
                print(f"⏳ Processed {i}/{total_count} transactions...")
            
            # Get original description from raw table for best cleaning
            raw_transaction = db.query(MillenniumTransactionRaw).filter(
                MillenniumTransactionRaw.transaction_date == transaction.transaction_date,
                MillenniumTransactionRaw.amount == (transaction.amount_spent or transaction.amount_received) * (-1 if transaction.amount_spent else 1)
            ).first()
            
            # Use original description or current one
            original_description = raw_transaction.description if raw_transaction else transaction.description
            
            # Apply enhanced cleaning
            new_description = clean_description(original_description)
            
            # Check if description changed
            if new_description != transaction.description:
                old_description = transaction.description
                transaction.description = new_description
                updated_count += 1
                
                # Re-categorize if description changed significantly
                new_category = categorizer.categorize_transaction(
                    new_description, 
                    transaction.transaction_type, 
                    transaction.beneficiary
                )
                
                if new_category != transaction.category:
                    transaction.category = new_category
                    recategorized_count += 1
                
                # Show some examples of changes
                if updated_count <= 10:
                    print(f"📝 Updated: '{old_description}' → '{new_description}'")
        
        # Commit changes
        if updated_count > 0:
            db.commit()
            print(f"\n✅ Successfully updated {updated_count} descriptions")
            print(f"🏷️  Re-categorized {recategorized_count} transactions")
        else:
            print("\nℹ️  No descriptions needed updating")
            
    except Exception as e:
        print(f"❌ Error during update: {str(e)}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    update_existing_descriptions()
