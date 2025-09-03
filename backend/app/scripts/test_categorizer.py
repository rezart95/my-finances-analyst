#!/usr/bin/env python3
"""
Test script for TransactionCategorizer logic ONLY.
This does NOT apply the special handling rules from curate_transactions.py.
For full logic testing, use fast_recategorize.py on existing curated data.
"""

from app.services.transaction_categorizer import TransactionCategorizer

def test_categorizer():
    print("🧪 Testing TransactionCategorizer logic ONLY")
    print("Note: This does NOT include special handling rules from curate_transactions.py")
    print("For full logic testing, use: python fast_recategorize.py")
    print("-" * 60)

    c = TransactionCategorizer()

    test_transactions = [
        {'description': 'MCDONALDS', 'transaction_type': 'PAYMENT CARD TRANSACTION'},
        {'description': 'ZABKA Z6860 K', 'transaction_type': 'PAYMENT CARD TRANSACTION'},
        {'description': 'WIZZ AIR', 'transaction_type': 'PAYMENT CARD TRANSACTION'},
        {'description': 'BAR WNE UW LABMASTERS', 'transaction_type': 'PAYMENT CARD TRANSACTION'},
        {'description': 'OPLATA ZA WYDANIE ZASWIADCZENIA', 'transaction_type': 'FEE'},
        {'description': 'ZUS', 'transaction_type': 'TRANSFER'},
        {'description': 'MEDIA MARKT', 'transaction_type': 'PAYMENT CARD TRANSACTION'},
        {'description': 'DOLADOWANIA.PLAY.PL', 'transaction_type': 'PAYMENT CARD TRANSACTION'}
    ]

    results = c.batch_categorize(test_transactions)
    for result in results:
        print(f"{result['description']} -> {result['category']}")

if __name__ == "__main__":
    test_categorizer()
