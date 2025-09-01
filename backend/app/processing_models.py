from pydantic import BaseModel
from enum import Enum
from typing import Optional

class ProcessingStatus(str, Enum):
    SUCCESS = "success"
    ERROR = "error"
    PROCESSING = "processing"

class ProcessingResponse(BaseModel):
    status: ProcessingStatus
    message: str
    transaction_count: Optional[int] = None
    output_file: Optional[str] = None
    processing_time: Optional[float] = None
    progress_id: Optional[str] = None
