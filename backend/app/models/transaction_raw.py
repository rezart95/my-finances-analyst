"""
Raw transaction model for unprocessed bank data.

This model represents transactions extracted directly from bank statements
before any cleaning or categorization. It stores all original fields from
the document processing service.

Attributes:
    id: Unique identifier for the transaction.
    transaction_date: Date when the transaction occurred.
    effective_date: Date when the transaction was effective.
    transaction_type: Type of transaction (e.g., "PAYMENT CARD TRANSACTION").
    beneficiary: Recipient of the transaction.
    description: Raw description from the bank statement.
    card_number: Associated card number.
    card_holder: Name of the card holder.
    posted_amount: Amount posted to the account.
    transaction_amount: Transaction amount.
    amount: General amount field.
    daily_transaction_number: Bank's daily transaction identifier.
    source_account: Account from which the transaction originated.
    originator: Entity that originated the transaction.
    payer: Entity that paid.
    beneficiary_bank: Bank of the beneficiary.
    destination_account: Account to which the transaction was sent.
    transaction_location: Location where the transaction occurred.
"""
from sqlalchemy import Column, Integer, String, Float, Date
from .database import Base

class MillenniumTransactionRaw(Base):
    """
    SQLAlchemy model for raw bank transaction.
    
    This table stores unprocessed transaction data extracted from documents.
    Data here is used as input for cleaning and curation processes
    """
    __tablename__ = "millennium_transactions_raw"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    # Google account email of the user who saved the row; every query filters on it.
    user_email = Column(String(255), nullable=True, index=True)
    transaction_date = Column(Date, nullable=True)
    effective_date = Column(Date, nullable=True)
    transaction_type = Column(String(128), nullable=True)
    beneficiary = Column(String(256), nullable=True)
    description = Column(String(512), nullable=True)
    card_number = Column(String(64), nullable=True)
    card_holder = Column(String(128), nullable=True)
    amount_posted = Column(Float, nullable=True)
    transaction_amount = Column(Float, nullable=True)
    amount = Column(Float, nullable=True)
    daily_transaction_number = Column(String(64), nullable=True)
    source_account = Column(String(128), nullable=True)
    originator = Column(String(128), nullable=True)
    payer = Column(String(128), nullable=True)
    beneficiary_bank = Column(String(128), nullable=True)
    destination_account = Column(String(128), nullable=True)
    transaction_location = Column(String(256), nullable=True)
