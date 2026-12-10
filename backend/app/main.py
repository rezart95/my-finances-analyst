"""
Main FastAPI application module.

This module serves as the entry point for the Bank Statement Processor application.
It initializes the FastAPI app, configures middleware, mounts static files, and
includes routers for various API endpoints.
"""

import os
import sys
import logging
from pathlib import Path
from datetime import datetime
from contextlib import asynccontextmanager

# Configure logging before any other imports
logging.getLogger('sqlalchemy.engine').setLevel(logging.ERROR)
logging.getLogger('sqlalchemy').setLevel(logging.ERROR)
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from .routers import documents, health, transactions, files, progress
from .routers.auth_google import router as google_router
from .models.database import get_engine
from .models.migrations import ensure_user_email_columns
from .config import ALLOWED_ORIGINS

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle application startup and shutdown events."""
    try:
        logger.info("🚀 FastAPI server starting up...")

        # Initialize database engine
        try:
            logger.info("🗄️ Initializing database engine...")
            engine = get_engine()
            # Test database connection with a simple query
            with engine.connect() as connection:
                result = connection.execute(text("SELECT 1")).fetchone()
            logger.info("✅ Database connection successful")
        except Exception as e:
            logger.error(f"❌ Database connection failed: {e}")
            logger.warning("⚠️ App will continue but database features may not work")
        else:
            try:
                ensure_user_email_columns(engine)
            except Exception as e:
                logger.error(f"❌ Schema migration failed: {e}")

        # Check Azure Document Intelligence configuration
        azure_endpoint = os.getenv("AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT")
        azure_key = os.getenv("AZURE_DOCUMENT_INTELLIGENCE_KEY")
        if azure_endpoint and azure_key:
            logger.info("🔗 Azure Document Intelligence configured")
        else:
            logger.warning("⚠️ Azure Document Intelligence not configured")

        # Mount static files
        mount_static_files()

        logger.info("✅ Startup complete!")
        
        yield
        
    except Exception as e:
        logger.error(f"❌ Error during startup: {e}")
        raise

# Initialize FastAPI application
app = FastAPI(
    title="Bank Statement Processor", 
    version="1.0.0",
    description="A comprehensive bank statement processing service with document intelligence capabilities.",
    lifespan=lifespan
)

# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Include routers
app.include_router(google_router, prefix="/api")
app.include_router(documents.router, prefix="/api") 
app.include_router(health.router, prefix="/api")
app.include_router(transactions.router, prefix="/api")
app.include_router(files.router, prefix="/api")
app.include_router(progress.router, prefix="/api")

# Mount static files for React frontend
def mount_static_files():
    """Mount static files for the React frontend."""
    try:
        static_dir = Path(__file__).parent.parent / "static"
        
        if static_dir.exists() and static_dir.is_dir():
            app.mount("/", StaticFiles(directory=str(static_dir), html=True), name="static")
            logger.info("✅ Static files mounted")
            return True
        else:
            logger.warning("⚠️ Static directory not found")
            
            # Create a simple fallback route for root
            @app.get("/")
            async def read_root():
                return {
                    "message": "Bank Statement Processor API",
                    "docs": "/docs",
                    "health": "/api/health",
                    "static_files_mounted": False
                }
            return False
            
    except Exception as e:
        logger.error(f"❌ Error mounting static files: {e}")
        
        # Create a fallback route with error info
        @app.get("/")
        async def read_root():
            return {
                "message": "Bank Statement Processor API",
                "docs": "/docs", 
                "health": "/api/health",
                "static_mounting_error": str(e)
            }
        return False


# For development and debugging
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "backend.app.main:app",
        host="0.0.0.0",
        port=8001,
        reload=True,
        log_level="info"
    )