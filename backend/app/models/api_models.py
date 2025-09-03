"""
Pydantic models for API request/response validation.

These models define the structure of data sent to and from the API,
ensuring type safety and automatic validation.
"""

from pydantic import BaseModel
from enum import Enum
from typing import Optional

class ProcessingStatus(str, Enum):
    """
    Enumeration of possible processing statuses
    
    Used to indicate the state of a document processing task
    """
    SUCCESS = "success"
    ERROR = "error"
    PROCESSING = "processing"

class ProcessingResponse(BaseModel):
    """
    Response model for document processing operations.

    Attributes:
        status: Current status of the processing.
        message: Human-readable message about the result.
        transaction_count: Number of transactions processed (if successful).
        output_file: Path to the generated output file.
        processing_time: Time taken to process (in seconds).
        progress_id: Unique ID for tracking progress.
    """
    status: ProcessingStatus
    message: str
    transaction_count: Optional[int] = None
    output_file: Optional[str] = None
    processing_time: Optional[float] = None
    progress_id: Optional[str] = None

class ProgressResponse(BaseModel):  # Renamed from ProcessResponse for clarity
    """
    Response model for processing progress updates.

    Attributes:
        progress_id: Unique ID of the processing task.
        total_files: Total number of files to process.
        completed_files: Number of files completed.
        failed_files: Number of files that failed.
        current_file: Name of the file currently being processed.
        status: Overall status of the task.
        completed_files_list: List of successfully processed files.
        failed_files_list: List of failed files.
    """
    progress_id: str
    total_files: int
    completed_files: int
    failed_files: int
    current_file: Optional[str] = None
    status: str
    completed_files_list: list[str] = []
    failed_files_list: list[str] = []