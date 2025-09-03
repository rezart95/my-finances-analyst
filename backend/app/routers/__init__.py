"""
Routers package for the FastAPI application.

This package contains all the API route modules for the bank statement processor.
"""
from .auth import router as auth_router
from .documents import router as documents_router
from .health import router as health_router
from .transactions import router as transactions_router
from .files import router as files_router
from .progress import router as progress_router

__all__ = [
    "auth_router", 
    "documents_router", 
    "health_router",
    "transactions_router",
    "files_router", 
    "progress_router"
]
