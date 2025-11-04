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

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from .routers import auth, documents, health, transactions, files, progress
from .models.database import get_engine

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI application
app = FastAPI(
    title="Bank Statement Processor", 
    version="1.0.0",
    description="A comprehensive bank statement processing service with document intelligence capabilities."
)

# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://my-finances-analyst.onrender.com",
        "https://finances-analyst-frontend.onrender.com"  # Your actual frontend URL
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api")
app.include_router(documents.router, prefix="/api") 
app.include_router(health.router, prefix="/api")
app.include_router(transactions.router, prefix="/api")
app.include_router(files.router, prefix="/api")
app.include_router(progress.router, prefix="/api")

# Mount static files for React frontend
def mount_static_files():
    """Mount static files for the React frontend."""
    logger.info("🔧 Attempting to mount static files...")
    try:
        static_dir = Path("backend/static")
        logger.info(f"📁 Checking static directory: {static_dir.absolute()}")
        
        if static_dir.exists() and static_dir.is_dir():
            logger.info(f"📁 Contents of static directory: {list(static_dir.iterdir())}")
            app.mount("/", StaticFiles(directory=str(static_dir), html=True), name="static")
            logger.info(f"✅ Mounted static files from: {static_dir.absolute()}")
            return True
        else:
            logger.warning(f"⚠️ Static directory not found: {static_dir.absolute()}")
            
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

# Application startup event
@app.on_event("startup")
async def startup_event():
    """Initialize the application on startup."""
    logger.info("=" * 50)
    logger.info("🚀 FastAPI server starting up...")
    logger.info(f"📍 Current working directory: {os.getcwd()}")
    logger.info(f"🐍 Python executable: {sys.executable}")
    logger.info(f"📚 Python path: {sys.path[:3]}...")  # Show first 3 paths
    logger.info(f"🌐 Server will run on: http://0.0.0.0:8000")
    logger.info("📖 Swagger docs: http://0.0.0.0:8000/docs")
    logger.info("⚡ Azure S0 tier: 100 calls/minute rate limit")
    logger.info("=" * 50)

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

    # Check Azure Document Intelligence configuration
    azure_endpoint = os.getenv("AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT_ANNA")
    azure_key = os.getenv("AZURE_DOCUMENT_INTELLIGENCE_KEY_ANNA")
    if azure_endpoint and azure_key:
        logger.info("🔗 Azure Document Intelligence configured")
    else:
        logger.warning("⚠️ Azure Document Intelligence not configured")

    # Mount static files
    mount_static_files()

    logger.info("✅ Startup complete!")


# For development and debugging
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "backend.app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )