"""
Progress router for tracking operation progress.

This module provides endpoints for monitoring the progress of long-running
operations like file processing.
"""
import logging
from fastapi import APIRouter, HTTPException, Depends

from ..models.api_models import ProgressResponse
from ..services.progress_tracker import progress_tracker
from ..routers.auth_dependencies import get_current_active_user
from ..routers.auth_models import User

# Configure logging
logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/progress",
    tags=["progress"],
    responses={404: {"description": "Not found"}},
)

@router.get("/{progress_id}", response_model=ProgressResponse, summary="Get operation progress")
async def get_progress(
    progress_id: str,
    current_user: User = Depends(get_current_active_user)
) -> ProgressResponse:
    """
    Get the progress of a long-running operation.

    Args:
        progress_id: Unique identifier for the operation
        current_user: Current authenticated user

    Returns:
        Progress information including completion status
    """
    try:
        progress_data = progress_tracker.get_progress(progress_id)
        
        if not progress_data:
            logger.warning(f"Progress ID not found: {progress_id} for user {current_user.username}")
            raise HTTPException(status_code=404, detail="Progress ID not found")

        logger.info(f"Progress requested for {progress_id} by user {current_user.username}")
        return ProgressResponse(**progress_data)
        
    except Exception as e:
        logger.error(f"Error retrieving progress {progress_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to retrieve progress: {str(e)}")
