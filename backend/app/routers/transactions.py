"""
Transactions router for handling transaction-related operations.

This module provides endpoints for managing, categorizing, and retrieving
transaction data from the curated database.
"""
import logging
from typing import List, Dict, Any

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from ..models.database import get_db
from ..models.transaction_curated import MillenniumTransactionCurated
from ..services.transaction_categorizer import TransactionCategorizer
from ..routers.auth_dependencies import get_current_user, require_writer
from ..routers.auth_models import User

# Configure logging
logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/transactions",
    tags=["transactions"],
    responses={404: {"description": "Not found"}},
)

@router.get("/curated", summary="Get all curated transactions")
def get_curated_transactions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> List[Dict[str, Any]]:
    """
    Get all curated transactions from the database.

    Args:
        current_user: Current authenticated user
        db: Database session

    Returns:
        List of curated transactions
    """
    try:
        logger.info(f"Fetching curated transactions for user: {current_user.username}")
        rows = (
            db.query(MillenniumTransactionCurated)
            .filter(MillenniumTransactionCurated.user_email == current_user.username)
            .limit(10000)
            .all()
        )
        logger.info(f"Query completed, found {len(rows)} transactions")
        
        result = []
        for row in rows:
            result.append({
                "id": row.id,
                "transaction_date": row.transaction_date.isoformat() if row.transaction_date else None,
                "transaction_type": row.transaction_type,
                "beneficiary": row.beneficiary,
                "description": row.description,
                "card_number": row.card_number,
                "card_holder": row.card_holder,
                "amount_received": row.amount_received,
                "amount_spent": row.amount_spent,
                "daily_transaction_number": row.daily_transaction_number,
                "source_account": row.source_account,
                "originator": row.originator,
                "payer": row.payer,
                "beneficiary_bank": row.beneficiary_bank,
                "destination_account": row.destination_account,
                "transaction_location": row.transaction_location,
                "category": row.category or "Other"
            })
        
        logger.info(f"Retrieved {len(result)} curated transactions for user {current_user.username}")
        return result
        
    except Exception as e:
        logger.error(f"Error retrieving curated transactions: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve transactions")

@router.post("/categorize", summary="Trigger transaction categorization")
def trigger_categorization(
    current_user: User = Depends(require_writer),
    db: Session = Depends(get_db)
) -> Dict[str, str]:
    """
    Trigger transaction categorization process.

    Args:
        current_user: Current authenticated user
        db: Database session

    Returns:
        Success message
    """
    try:
        categorizer = TransactionCategorizer()
        
        # Add category column if it doesn't exist
        categorizer.add_category_column_to_database(db)

        # Re-categorize this user's transactions with updated logic
        categorizer.recategorize_transactions(db, use_full_logic=True, user_email=current_user.username)

        logger.info(f"Transaction categorization triggered by user {current_user.username}")
        return {"status": "success", "message": "Transactions categorized successfully"}
        
    except Exception as e:
        logger.error(f"Categorization failed: {e}")
        raise HTTPException(status_code=500, detail="Categorization failed")

@router.get("/categories", summary="Get all available categories")
def get_categories(
    current_user: User = Depends(get_current_user)
) -> Dict[str, List[str]]:
    """
    Get all available transaction categories.

    Args:
        current_user: Current authenticated user

    Returns:
        Dictionary with list of categories
    """
    try:
        categorizer = TransactionCategorizer()
        categories = list(categorizer.category_mappings.keys())
        
        logger.info(f"Retrieved {len(categories)} categories for user {current_user.username}")
        return {"categories": categories}
        
    except Exception as e:
        logger.error(f"Error retrieving categories: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to retrieve categories: {str(e)}")
