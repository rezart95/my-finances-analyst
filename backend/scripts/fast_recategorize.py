#!/usr/bin/env python3
"""
Fast re-categorization script for existing curated transactions.
This applies BOTH TransactionCategorizer logic AND special handling rules from curate_transactions.py.
Much faster than full reprocessing since it works on existing curated data
"""

import sys
import os

# Add the backend directory to the Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.transaction_categorizer import recategorize_curated_with_full_logic

def main():
    print("Starting fast re-categorization of existing curated transactions...")
    print("This will apply both TransactionCategorizer logic and special handling rules.")
    print()

    try:
        recategorize_curated_with_full_logic()
        print("\n✅ Re-categorization completed successfully!")
    except Exception as e:
        print(f"\n❌ Error during re-categorization: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
