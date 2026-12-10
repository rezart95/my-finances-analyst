"""
Documents router for handling document processing operations.

This module provides endpoints for uploading, processing, and retrieving
bank statement documents using Azure Document Intelligence.
"""
import logging
import os
import pandas as pd
from pathlib import Path
from typing import List, Optional, Dict, Any, Generator
from datetime import datetime

from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, BackgroundTasks
from sqlalchemy.orm import Session

from ..models.database import SessionLocal
from ..models.api_models import ProcessingStatus, ProcessingResponse
from ..services.document_processor import DocumentProcessor
from ..services.user_files import user_files_dir
from ..services.transaction_curator import curate_transactions
from ..routers.auth_dependencies import get_current_active_user, require_writer
from ..routers.auth_models import User

# Configure logging
logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/documents",
    tags=["documents"],
    responses={404: {"description": "Not found"}},
)

def get_db() -> Generator[Session, None, None]:
    """Dependency to get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/upload", summary="Upload and process bank statement documents")
async def upload_documents(
    background_tasks: BackgroundTasks,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> ProcessingResponse:
    """
    Upload multiple bank statement documents for processing.

    This endpoint accepts PDF files, processes them using Azure Document Intelligence,
    extracts transaction data, and stores it in the database.

    Args:
        files: List of PDF files to process
        db: Database session

    Returns:
        ProcessingResponse with processing status and IDs
    """
    if not files:
        raise HTTPException(status_code=400, detail="No files provided")
    
    if len(files) > 2:
        raise HTTPException(status_code=400, detail=f"Too many files. Maximum allowed is 2.")

    # Validate file types
    allowed_extensions = {".pdf", ".jpg", ".jpeg", ".png", ".bmp", ".tiff", ".heif", ".heic"}
    max_file_size = 50 * 1024 * 1024  # 50 MB
    for file in files:
        print(f"Received file: {file.filename}, size: {len(await file.read())}")
        await file.seek(0)
        if not any(file.filename.lower().endswith(ext) for ext in allowed_extensions):
            raise HTTPException(
                status_code=400,
                detail=f"File {file.filename} is not a supported format. Only PDF, JPG, JPEG, PNG, BMP, TIFF, HEIF, and HEIC files are allowed."
            )
        # Check file size
        file_size = len(await file.read())
        await file.seek(0)  # Reset file pointer
        if file_size > max_file_size:
            raise HTTPException(
                status_code=400,
                detail=f"File {file.filename} is too large. Maximum allowed size is 50 MB. File size: {file_size / (1024*1024):.2f} MB."
            )

    try:
        processor = DocumentProcessor(output_dir=user_files_dir(current_user.username))
        processed_files = []
        all_transactions = []  # Collect all transactions from all files

        for file in files:
            # Read file content
            content = await file.read()
            
            try:
                # Process the document using bytes directly
                result = await processor.process_document(
                    file_bytes=content, 
                    original_filename=file.filename
                )
                
                # Extract transactions from the result for combining
                if result.get("transaction_count", 0) > 0:
                    # Read the generated CSV to get the transactions
                    import pandas as pd
                    from pathlib import Path
                    
                    csv_path = processor.output_dir / result.get("output_file", "")
                    if csv_path.exists():
                        df = pd.read_csv(csv_path)
                        # Add source filename for tracking
                        df['SOURCE_FILE'] = file.filename
                        all_transactions.append(df)
                
                # Document processed successfully
                processed_files.append({
                    "filename": file.filename,
                    "status": "processed",
                    "transaction_count": result.get("transaction_count", 0),
                    "output_file": result.get("output_file", ""),
                    "processing_time": result.get("processing_time", 0)
                })

                # NOTE: Transactions are only extracted, not saved to database
                # Users must click the Save button to save to database
                
            except Exception as e:
                logger.error(f"Error processing {file.filename}: {str(e)}")
                processed_files.append({
                    "filename": file.filename,
                    "status": "failed",
                    "error": str(e)
                })

        # Create processing response
        processed_count = len([f for f in processed_files if f["status"] == "processed"])
        failed_count = len([f for f in processed_files if f["status"] == "failed"])
        total_count = len(files)
        
        status = ProcessingStatus.SUCCESS if processed_count == total_count else ProcessingStatus.ERROR
        total_transaction_count = sum(f.get("transaction_count", 0) for f in processed_files if f["status"] == "processed")
        total_processing_time = sum(f.get("processing_time", 0) for f in processed_files if f["status"] == "processed")
        
        # Create combined CSV file if multiple files were processed with transactions
        combined_output_file = None
        if len(all_transactions) > 1:
            # Combine all transactions into one DataFrame
            combined_df = pd.concat(all_transactions, ignore_index=True)
            
            # Generate combined output file
            from datetime import datetime
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            combined_filename = f"combined_transactions_{timestamp}.csv"
            combined_path = processor.output_dir / combined_filename
            combined_df.to_csv(combined_path, index=False, encoding='utf-8-sig')
            combined_output_file = combined_filename
            
            logger.info(f"Created combined CSV with {len(combined_df)} total transactions from {len(all_transactions)} files")
        elif len(all_transactions) == 1:
            # Single file, use its output file
            for f in processed_files:
                if f["status"] == "processed" and f.get("output_file"):
                    combined_output_file = f.get("output_file")
                    break
        
        # Use combined file if available, otherwise get the first successful output file
        output_file = combined_output_file
        
        # Build error messages
        error_messages = [f["error"] for f in processed_files if f["status"] == "failed"]
        error_text = f" Errors: {', '.join(error_messages)}" if error_messages else ""
        
        return ProcessingResponse(
            status=status,
            message=f"Processed {processed_count} of {total_count} files successfully. {failed_count} failed.{error_text}" if failed_count > 0 else f"Successfully processed all {total_count} files.",
            transaction_count=total_transaction_count,
            output_file=output_file,
            processing_time=round(total_processing_time, 2)
        )

    except Exception as e:
        logger.error(f"Error processing documents: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

@router.get("/status/{processing_id}", summary="Get processing status")
async def get_processing_status(
    processing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> ProcessingStatus:
    """
    Get the status of a document processing operation.

    Args:
        processing_id: ID of the processing operation
        db: Database session

    Returns:
        ProcessingStatus object
    """
    status = db.query(ProcessingStatus).filter(ProcessingStatus.id == processing_id).first()

    if not status:
        raise HTTPException(status_code=404, detail="Processing status not found")

    return status

@router.get("/status", summary="Get all processing statuses")
async def get_all_processing_statuses(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> List[ProcessingStatus]:
    """
    Get a list of all processing statuses.

    Args:
        skip: Number of records to skip
        limit: Maximum number of records to return
        db: Database session

    Returns:
        List of ProcessingStatus objects
    """
    statuses = db.query(ProcessingStatus).offset(skip).limit(limit).all()
    return statuses

@router.delete("/status/{processing_id}", summary="Delete processing status")
async def delete_processing_status(
    processing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_writer)
) -> Dict[str, str]:
    """
    Delete a processing status record.

    Args:
        processing_id: ID of the processing operation to delete
        db: Database session

    Returns:
        Success message
    """
    status = db.query(ProcessingStatus).filter(ProcessingStatus.id == processing_id).first()

    if not status:
        raise HTTPException(status_code=404, detail="Processing status not found")

    db.delete(status)
    db.commit()

    return {"message": f"Processing status {processing_id} deleted successfully"}
