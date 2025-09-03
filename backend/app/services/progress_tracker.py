"""
Progress tracking service for monitoring long-running operations.

This service provides a centralized way to track progress of file processing
and other time-consuming operations.
"""
import uuid
from typing import Dict, Any, Optional
from threading import Lock

class ProgressTracker:
    """
    Service for tracking progress of long-running operations.
    
    Uses in-memory storage with thread-safe access.
    """
    
    def __init__(self):
        """Initialize the progress tracker."""
        self._progress_store: Dict[str, Dict[str, Any]] = {}
        self._lock = Lock()
    
    def create_progress(self, total_files: int) -> str:
        """
        Create a new progress tracking entry.
        
        Args:
            total_files: Total number of files to process
            
        Returns:
            Unique progress ID
        """
        progress_id = str(uuid.uuid4())
        
        with self._lock:
            self._progress_store[progress_id] = {
                "progress_id": progress_id,
                "total_files": total_files,
                "completed_files": 0,
                "failed_files": 0,
                "current_file": None,
                "status": "processing",
                "completed_files_list": [],
                "failed_files_list": []
            }
        
        return progress_id
    
    def update_progress(self, progress_id: str, updates: Dict[str, Any]) -> bool:
        """
        Update progress information.
        
        Args:
            progress_id: Progress ID to update
            updates: Dictionary of fields to update
            
        Returns:
            True if updated successfully, False if progress_id not found
        """
        with self._lock:
            if progress_id not in self._progress_store:
                return False
            
            self._progress_store[progress_id].update(updates)
            return True
    
    def get_progress(self, progress_id: str) -> Optional[Dict[str, Any]]:
        """
        Get progress information.
        
        Args:
            progress_id: Progress ID to retrieve
            
        Returns:
            Progress information or None if not found
        """
        with self._lock:
            return self._progress_store.get(progress_id)
    
    def complete_file(self, progress_id: str, filename: str) -> bool:
        """
        Mark a file as completed.
        
        Args:
            progress_id: Progress ID
            filename: Name of completed file
            
        Returns:
            True if updated successfully
        """
        with self._lock:
            if progress_id not in self._progress_store:
                return False
            
            progress = self._progress_store[progress_id]
            progress["completed_files"] += 1
            progress["completed_files_list"].append(filename)
            
            # Update status if all files are processed
            if (progress["completed_files"] + progress["failed_files"]) >= progress["total_files"]:
                progress["status"] = "completed"
                progress["current_file"] = None
            
            return True
    
    def fail_file(self, progress_id: str, filename: str, error: str = None) -> bool:
        """
        Mark a file as failed.
        
        Args:
            progress_id: Progress ID
            filename: Name of failed file
            error: Optional error message
            
        Returns:
            True if updated successfully
        """
        with self._lock:
            if progress_id not in self._progress_store:
                return False
            
            progress = self._progress_store[progress_id]
            progress["failed_files"] += 1
            progress["failed_files_list"].append(filename)
            
            # Update status if all files are processed
            if (progress["completed_files"] + progress["failed_files"]) >= progress["total_files"]:
                progress["status"] = "completed"
                progress["current_file"] = None
            
            return True
    
    def set_current_file(self, progress_id: str, filename: str) -> bool:
        """
        Set the currently processing file.
        
        Args:
            progress_id: Progress ID
            filename: Name of current file
            
        Returns:
            True if updated successfully
        """
        return self.update_progress(progress_id, {"current_file": filename})
    
    def set_error(self, progress_id: str, error_message: str) -> bool:
        """
        Mark progress as error state.
        
        Args:
            progress_id: Progress ID
            error_message: Error description
            
        Returns:
            True if updated successfully
        """
        return self.update_progress(progress_id, {
            "status": "error",
            "error_message": error_message,
            "current_file": None
        })
    
    def cleanup_old_progress(self, max_entries: int = 100):
        """
        Clean up old progress entries to prevent memory leaks.
        
        Args:
            max_entries: Maximum number of entries to keep
        """
        with self._lock:
            if len(self._progress_store) > max_entries:
                # Remove oldest entries (simple FIFO)
                entries_to_remove = len(self._progress_store) - max_entries
                oldest_keys = list(self._progress_store.keys())[:entries_to_remove]
                
                for key in oldest_keys:
                    del self._progress_store[key]

# Global progress tracker instance
progress_tracker = ProgressTracker()
