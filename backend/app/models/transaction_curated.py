"""
Curated transaction model for processed bank data.

This model represents transactions after cleaning, categorization, and enrichment.
It includes derived fields like category and separated amounts for analysis.

Attributes:
    id: Unique identifier for the transaction.
    transaction_date: Date when the transaction occurred.
    daily_transaction_number: Bank's daily transaction identifier.
    transaction_type: Type of transaction.
    beneficiary: Recipient of the transaction.
    description: Cleaned and standardized description.
    category: Categorized type (e.g., "Groceries", "Utilities").
    amount_received: Positive amount received.
    amount_spent: Negative amount spent.
    card_number: Associated card number.
    card_holder: Name of the card holder.
    source_account: Account from which the transaction originated.
    originator: Entity that originated the transaction.
    payer: Entity that paid.
    beneficiary_bank: Bank of the beneficiary.
    destination_account: Account to which the transaction was sent.
    transaction_location: Location where the transaction occurred.
"""
from sqlalchemy import Column, Integer, String, Float, Date
from .database import Base

class MillenniumTransactionCurated(Base):
    """
    SQLAlchemy model for curated bank transactions.

    This table stores processed transaction data after cleaning and categorization.
    It separates amounts into received/spent and adds categories for reporting.
    """
    __tablename__ = "millennium_transactions_curated"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    # Google account email of the user who saved the row; every query filters on it.
    user_email = Column(String(255), nullable=True, index=True)
    # The raw row this was curated from; unique, so a raw row is never curated twice.
    raw_id = Column(Integer, nullable=True, unique=True)
    transaction_date = Column(Date, nullable=True)
    daily_transaction_number = Column(String(64), nullable=True)
    transaction_type = Column(String(128), nullable=True)
    beneficiary = Column(String(256), nullable=True)
    description = Column(String(512), nullable=True)
    category = Column(String(50), nullable=True, default="Other")
    amount_received = Column(Float, nullable=True)
    amount_spent = Column(Float, nullable=True)
    card_number = Column(String(64), nullable=True)
    card_holder = Column(String(128), nullable=True)
    source_account = Column(String(128), nullable=True)
    originator = Column(String(128), nullable=True)
    payer = Column(String(128), nullable=True)
    beneficiary_bank = Column(String(128), nullable=True)
    destination_account = Column(String(128), nullable=True)
    transaction_location = Column(String(256), nullable=True)