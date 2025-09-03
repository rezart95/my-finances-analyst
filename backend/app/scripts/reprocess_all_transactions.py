#!/usr/bin/env python3
"""
Script to reprocess all transactions with the enhanced cleaning logic.
This will clear the curated table and rebuild it with improved descriptions.
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.database import SessionLocal
from backend.app.models.transaction_curated import MillenniumTransactionCurated
from backend.app.services.transaction_curator import curate_transactions

def reprocess_all_transactions():
    """
    Clear the curated table and reprocess all raw transactions with enhanced cleaning
    """
    print("🔄 Starting transaction reprocessing with enhanced cleaning...")
    
    # Get database session
    db = SessionLocal()
    
    try:
        # Step 1: Count existing curated transactions
        existing_count = db.query(MillenniumTransactionCurated).count()
        print(f"📊 Found {existing_count} existing curated transactions")
        
        if existing_count > 0:
            # Ask for confirmation
            response = input(f"⚠️  This will delete {existing_count} curated transactions and recreate them. Continue? (y/N): ")
            if response.lower() != 'y':
                print("❌ Operation cancelled")
                return
            
            # Step 2: Clear existing curated transactions
            print("🗑️  Clearing existing curated transactions...")
            db.query(MillenniumTransactionCurated).delete()
            db.commit()
            print("✅ Cleared existing curated transactions")
        
        # Step 3: Reprocess all transactions with new cleaning logic
        print("🚀 Processing all transactions with enhanced cleaning...")
        curate_transactions(db)
        
        # Step 4: Show results
        new_count = db.query(MillenniumTransactionCurated).count()
        print(f"✅ Successfully processed {new_count} transactions with enhanced cleaning")
        
        # Step 5: Show sample of cleaned descriptions
        print("\n📝 Sample of cleaned descriptions:")
        sample_transactions = db.query(MillenniumTransactionCurated).limit(10).all()
        for i, t in enumerate(sample_transactions, 1):
            print(f"{i:2d}. {t.description} (Category: {t.category})")
            
    except Exception as e:
        print(f"❌ Error during reprocessing: {str(e)}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    reprocess_all_transactions()
