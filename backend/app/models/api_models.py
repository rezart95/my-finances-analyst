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
    """
    status: ProcessingStatus
    message: str
    transaction_count: Optional[int] = None
    output_file: Optional[str] = None
    processing_time: Optional[float] = None
