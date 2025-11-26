#!/usr/bin/env python3
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.models.database import SessionLocal
from sqlalchemy import text

def check_database_schema():
    """Check the actual columns in the millennium_transaction_curated table."""
    db = SessionLocal()
    try:
        # Query to get all columns in the table
        result = db.execute(text("""
            SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_NAME = 'millennium_transaction_curated'
            ORDER BY ORDINAL_POSITION
        """))

        print("Current columns in millennium_transaction_curated table:")
        print("-" * 60)
        for row in result:
            print(f"{row[0]:<25} {row[1]:<15} {row[2]:<10} {str(row[3]):<15}")

    except Exception as e:
        print(f"Error checking database schema: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    check_database_schema()
