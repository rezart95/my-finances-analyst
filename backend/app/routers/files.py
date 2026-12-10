"""
Files router for handling file operations and data management.

This module provides endpoints for downloading files, viewing CSV data as tables,
and saving edited table data to the database.
"""
import logging
import re
from pathlib import Path
from typing import Dict, Any, List, Generator

import pandas as pd
from fastapi import APIRouter, HTTPException, Depends, Body
from fastapi.responses import FileResponse, JSONResponse
from sqlalchemy.orm import Session

from ..models.database import SessionLocal
from ..models.transaction_raw import MillenniumTransactionRaw
from ..models.transaction_curated import MillenniumTransactionCurated
from ..services.transaction_curator import curate_transactions
from ..services.user_files import resolve_user_file
from ..routers.auth_dependencies import get_current_active_user, require_writer
from ..routers.auth_models import User

# Configure logging
logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/files",
    tags=["files"],
    responses={404: {"description": "Not found"}},
)

def get_db() -> Generator[Session, None, None]:
    """Dependency to get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/download/{filename}", summary="Download processed CSV file")
async def download_file(
    filename: str,
    current_user: User = Depends(get_current_active_user)
):
    """
    Download one of the signed-in user's processed CSV files.

    Args:
        filename: Name of the file to download
        current_user: Current authenticated user

    Returns:
        FileResponse with the CSV file
    """
    file_path = resolve_user_file(current_user.username, filename)
    return FileResponse(path=file_path, filename=filename, media_type='text/csv')

@router.get("/table/{filename}", summary="Get CSV file as JSON table")
async def get_table(
    filename: str,
    current_user: User = Depends(get_current_active_user)
) -> Dict[str, Any]:
    """
    Get one of the signed-in user's CSV files as a JSON table.

    Args:
        filename: Name of the CSV file
        current_user: Current authenticated user

    Returns:
        JSON with columns and rows
    """
    file_path = resolve_user_file(current_user.username, filename)
    try:
        df = pd.read_csv(file_path)
    except Exception as e:
        logger.error(f"Error reading table {filename}: {e}")
        raise HTTPException(status_code=500, detail="Failed to read table")
    return {
        "columns": list(df.columns),
        "rows": df.fillna("").values.tolist()
    }

@router.post("/save-table", summary="Save edited table to database")
async def save_table(
    payload: dict = Body(...),
    current_user: User = Depends(require_writer),
    db: Session = Depends(get_db)
) -> Dict[str, str]:
    """
    Save edited table data to the database.

    Args:
        payload: Table data payload
        current_user: Current authenticated user
        db: Database session

    Returns:
        Success message with processing details
    """
    try:
        logger.info(f"Table save requested by user {current_user.username}")

        # Handle different payload formats
        if "table_data" in payload:
            # Frontend is sending array of objects
            table_data = payload.get("table_data")
            if not table_data or not isinstance(table_data, list):
                raise HTTPException(status_code=400, detail="Invalid table_data format")

            # Extract columns from first row
            if not table_data:
                raise HTTPException(status_code=400, detail="No data to save")

            columns = list(table_data[0].keys())
            rows = [list(row.values()) for row in table_data]

            logger.debug(f"Converted table_data format - columns: {columns}")
            logger.debug(f"rows count: {len(rows)}")
        else:
            # Original format with columns and rows
            columns = payload.get("columns")
            rows = payload.get("rows")
            logger.debug(f"Original format - columns: {columns}")

        if not columns or not rows:
            logger.warning(f"Missing columns or rows - columns: {bool(columns)}, rows: {bool(rows)}")
            raise HTTPException(status_code=400, detail="Missing columns or rows")

        # Normalize column names for database mapping
        def normalize(col):
            return col.lower().replace(" ", "_")
        model_fields = [normalize(col) for col in columns]

        # Fields a client may set. id and user_email are server-controlled: the
        # owner always comes from the token, never from the submitted table.
        valid_fields = set(MillenniumTransactionRaw.__table__.columns.keys()) - {"id", "user_email"}
        user_email = current_user.username
        float_fields = {"amount_posted", "transaction_amount", "amount"}
        date_fields = {"transaction_date", "effective_date"}

        def clean_float(val):
            """Clean and convert value to float."""
            if val is None or val == "":
                return None
            try:
                # Remove currency symbols, spaces, and thousands separators
                val = str(val)
                val = re.sub(r"[^0-9,\.-]", "", val)  # keep digits, comma, dot, minus
                val = val.replace(",", "")  # remove thousands separator (comma)
                return float(val)
            except Exception:
                return None

        # Check for existing transactions to avoid duplicates
        existing_transactions = db.query(MillenniumTransactionRaw).filter(
            MillenniumTransactionRaw.user_email == user_email
        ).all()
        existing_signatures = set()

        for existing in existing_transactions:
            # Create signature based on key fields
            amt = existing.amount_posted if existing.amount_posted is not None else existing.amount
            signature = (
                existing.transaction_date,
                existing.description,
                existing.beneficiary,
                amt,
                existing.transaction_type,
                existing.source_account
            )
            existing_signatures.add(signature)

        new_rows_count = 0
        potential_duplicates = []

        for row in rows:
            data = {}
            for field, value in zip(model_fields, row):
                if field not in valid_fields:
                    continue
                if field in float_fields:
                    data[field] = clean_float(value)
                elif field in date_fields:
                    if value:
                        try:
                            data[field] = pd.to_datetime(value).date()
                        except Exception:
                            data[field] = None
                    else:
                        data[field] = None
                else:
                    data[field] = value if value not in (None, "") else None

            # Fill missing fields with None
            for field in valid_fields:
                if field not in data:
                    data[field] = None
            data["user_email"] = user_email

            # Create signature for current row
            amt = data.get('amount_posted') or data.get('amount')
            current_signature = (
                data.get('transaction_date'),
                data.get('description'),
                data.get('beneficiary'),
                amt,
                data.get('transaction_type'),
                data.get('source_account')
            )

            # Check if this would be a duplicate (for logging purposes)
            if current_signature in existing_signatures:
                potential_duplicates.append(data)

            # Add all transactions regardless of duplicates
            db.add(MillenniumTransactionRaw(**data))
            new_rows_count += 1
            existing_signatures.add(current_signature)

        if new_rows_count > 0:
            db.commit()
            logger.info(f"Added {new_rows_count} new transactions to database")
        else:
            logger.info("No new transactions to add")

        # Log potential duplicates
        if potential_duplicates:
            logger.warning(f"Found {len(potential_duplicates)} potential duplicate transactions (but all were saved)")
        else:
            logger.info("No potential duplicate transactions found")

        # Get curated table count before ETL
        curated_before = db.query(MillenniumTransactionCurated).filter(
            MillenniumTransactionCurated.user_email == user_email
        ).count()

        # Run ETL to populate curated table (only processes new transactions now)
        curate_transactions(db, user_email)

        # Get curated table count after ETL
        curated_after = db.query(MillenniumTransactionCurated).filter(
            MillenniumTransactionCurated.user_email == user_email
        ).count()
        curated_added = curated_after - curated_before

        logger.info(f"ETL Processing: Added {curated_added} transactions to curated table")
        logger.info(f"Total transactions in curated table: {curated_after}")

        return {
            "status": "success", 
            "message": f"Processed {new_rows_count} transactions, {len(potential_duplicates)} potential duplicates found (all saved), {curated_added} added to curated table"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to save table: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to save table")
