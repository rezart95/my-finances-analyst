"""
Documents router: read uploaded bank statements with Azure Document Intelligence.

Reading never stores anything: the transactions go to a CSV in the user's own
export folder, and only the save endpoint (routers/files.py) writes to the database.
"""
import logging
from datetime import date, datetime
from typing import List

import pandas as pd
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..models.api_models import ProcessingStatus, ProcessingResponse
from ..models.database import get_db
from ..models.visitor_allowance import VisitorFileRead
from ..services.document_processor import DocumentProcessor
from ..services.user_files import user_files_dir
from ..routers.auth_dependencies import get_current_user, can_write
from ..routers.auth_models import User

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/documents",
    tags=["documents"],
    responses={404: {"description": "Not found"}},
)

# The frontend mirrors these (frontend/src/components/upload/useDocumentUpload.js).
MAX_FILES_PER_UPLOAD = 2
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB
ALLOWED_EXTENSIONS = (".pdf", ".jpg", ".jpeg", ".png", ".bmp", ".tiff", ".heif", ".heic")

# Every file read costs Azure quota, and anyone with a Google account can sign in,
# so visitors (accounts that cannot save) get a daily allowance; writers do not.
VISITOR_FILES_PER_DAY = 10


def charge_visitor_allowance(user: User, file_count: int, db: Session, retry: bool = True) -> None:
    """Count files against a visitor's daily allowance, or refuse with 429 when it is used up."""
    if can_write(user):
        return
    today = date.today()
    db.query(VisitorFileRead).filter(VisitorFileRead.day < today).delete()
    # The row lock makes two uploads at once count in turn instead of both reading the old total.
    row = (
        db.query(VisitorFileRead)
        .filter_by(user_email=user.username, day=today)
        .with_for_update()
        .one_or_none()
    )
    used = row.files if row else 0
    if used + file_count > VISITOR_FILES_PER_DAY:
        db.commit()
        raise HTTPException(
            status_code=429,
            detail=f"This demo reads up to {VISITOR_FILES_PER_DAY} files per account per day. Try again tomorrow.",
        )
    if row:
        row.files = used + file_count
    else:
        db.add(VisitorFileRead(user_email=user.username, day=today, files=file_count))
    try:
        db.commit()
    except IntegrityError:  # another upload created today's row first; count again on top of it
        db.rollback()
        if not retry:
            raise
        charge_visitor_allowance(user, file_count, db, retry=False)


@router.post("/upload", summary="Upload and process bank statement documents")
async def upload_documents(
    files: List[UploadFile] = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ProcessingResponse:
    """Read up to MAX_FILES_PER_UPLOAD statements and return their transactions as a CSV."""
    if not files:
        raise HTTPException(status_code=400, detail="No files provided")
    if len(files) > MAX_FILES_PER_UPLOAD:
        raise HTTPException(status_code=400, detail=f"Too many files. Maximum allowed is {MAX_FILES_PER_UPLOAD}.")

    uploads = []
    for file in files:
        name = file.filename or ""
        if not name.lower().endswith(ALLOWED_EXTENSIONS):
            raise HTTPException(
                status_code=400,
                detail=f"File {name} is not a supported format. Only PDF, JPG, JPEG, PNG, BMP, TIFF, HEIF, and HEIC files are allowed.",
            )
        content = await file.read()
        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail=f"File {name} is too large. Maximum allowed size is 50 MB. File size: {len(content) / (1024 * 1024):.2f} MB.",
            )
        uploads.append((name, content))

    charge_visitor_allowance(current_user, len(uploads), db)

    try:
        processor = DocumentProcessor(output_dir=user_files_dir(current_user.username))
        processed_files = []
        all_transactions = []  # one DataFrame per file that produced transactions

        for name, content in uploads:
            try:
                result = await processor.process_document(file_bytes=content, original_filename=name)

                if result.get("transaction_count", 0) > 0:
                    csv_path = processor.output_dir / result.get("output_file", "")
                    if csv_path.exists():
                        df = pd.read_csv(csv_path)
                        df["SOURCE_FILE"] = name
                        all_transactions.append(df)

                processed_files.append({
                    "filename": name,
                    "status": "processed",
                    "transaction_count": result.get("transaction_count", 0),
                    "output_file": result.get("output_file", ""),
                    "processing_time": result.get("processing_time", 0),
                })
            except Exception as e:
                logger.error(f"Error processing {name}: {e}")
                processed_files.append({"filename": name, "status": "failed", "error": str(e)})

        processed = [f for f in processed_files if f["status"] == "processed"]
        failed = [f for f in processed_files if f["status"] == "failed"]
        total_count = len(uploads)

        # One CSV for the whole upload: combined when several files produced transactions.
        output_file = None
        if len(all_transactions) > 1:
            combined_df = pd.concat(all_transactions, ignore_index=True)
            output_file = f"combined_transactions_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
            combined_df.to_csv(processor.output_dir / output_file, index=False, encoding="utf-8-sig")
            logger.info(f"Created combined CSV with {len(combined_df)} transactions from {len(all_transactions)} files")
        elif len(all_transactions) == 1:
            output_file = next((f["output_file"] for f in processed if f.get("output_file")), None)

        if failed:
            errors = ", ".join(f["error"] for f in failed)
            message = f"Processed {len(processed)} of {total_count} files successfully. {len(failed)} failed. Errors: {errors}"
        else:
            message = f"Successfully processed all {total_count} files."

        return ProcessingResponse(
            status=ProcessingStatus.SUCCESS if len(processed) == total_count else ProcessingStatus.ERROR,
            message=message,
            transaction_count=sum(f.get("transaction_count", 0) for f in processed),
            output_file=output_file,
            processing_time=round(sum(f.get("processing_time", 0) for f in processed), 2),
        )

    except Exception as e:
        logger.error(f"Error processing documents: {e}")
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")
