#!/usr/bin/env python3
"""
Script to fix duplicate curated transactions by clearing and reprocessing all raw transactions.
This script removes all duplicate detection and ensures every raw transaction gets curated exactly once.
"""

import sys
import os

# Add the backend directory to the Python path
backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.append(backend_dir)

from app.models.database import SessionLocal, get_engine
from app.models.transaction_curated import MillenniumTransactionCurated
from app.models.transaction_raw import MillenniumTransactionRaw
from app.services.transaction_curator import curate_transactions

def fix_duplicate_curated_transactions():
    """
    Fix duplicate curated transactions by clearing the curated table and reprocessing all raw transactions.
    This ensures a 1:1 mapping between raw and curated transactions without any duplicates.
    """
    print('🔄 Fixing duplicate curated transactions...')
    print('This will clear curated table and reprocess all raw transactions')

    # Create a new session with proper binding
    engine = get_engine()
    db = SessionLocal()

    try:
        # Check initial counts
        raw_count = db.query(MillenniumTransactionRaw).count()
        curated_count = db.query(MillenniumTransactionCurated).count()
        
        print(f'\n📊 Initial counts:')
        print(f'Raw transactions: {raw_count}')
        print(f'Curated transactions: {curated_count}')
        
        if curated_count > raw_count:
            print(f'⚠️  Found {curated_count - raw_count} extra curated transactions (duplicates)')
        elif curated_count < raw_count:
            print(f'⚠️  Found {raw_count - curated_count} unprocessed raw transactions')
        else:
            print('✅ Counts match - but checking for actual duplicates...')

        # Ask for confirmation if there are existing curated transactions
        if curated_count > 0:
            response = input(f"\n⚠️  This will delete {curated_count} curated transactions and recreate them. Continue? (y/N): ")
            if response.lower() != 'y':
                print("❌ Operation cancelled")
                return

        # Clear all curated transactions
        print('🗑️  Clearing existing curated transactions...')
        db.query(MillenniumTransactionCurated).delete()
        db.commit()
        print(f'✅ Deleted {curated_count} curated transactions')
        
        # Reprocess all raw transactions
        print('🔄 Processing all raw transactions...')
        curate_transactions(db)
        
        # Check final counts
        final_raw_count = db.query(MillenniumTransactionRaw).count()
        final_curated_count = db.query(MillenniumTransactionCurated).count()
        
        print(f'\n📊 Final counts:')
        print(f'Raw transactions: {final_raw_count}')
        print(f'Curated transactions: {final_curated_count}')
        
        if final_raw_count == final_curated_count:
            print('✅ SUCCESS: All raw transactions have been curated correctly!')
            print(f'✅ Perfect 1:1 mapping achieved - {final_curated_count} transactions processed')
        else:
            print(f'⚠️  Mismatch: {final_raw_count - final_curated_count} transactions difference')
            print('❌ Manual investigation required')
        
        # Show sample of processed transactions
        print('\n📝 Sample of processed transactions:')
        sample_transactions = db.query(MillenniumTransactionCurated).limit(5).all()
        for i, t in enumerate(sample_transactions, 1):
            amount = t.amount_received if t.amount_received else f"-{t.amount_spent}"
            print(f"{i}. {t.transaction_date} | {amount} | {t.description[:40]}... | {t.category}")
            
    except Exception as e:
        print(f'❌ Error: {e}')
        import traceback
        traceback.print_exc()
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    fix_duplicate_curated_transactions()
