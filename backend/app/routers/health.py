"""
Health check router for the application.

This module provides endpoints to check the health and status of various
application components like database connectivity and service availability.
"""
import logging
from datetime import datetime
from typing import Dict, Any

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from ..models.database import SessionLocal
from ..models.transaction_curated import MillenniumTransactionCurated

# Configure logging
logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/health",
    tags=["health"],
    responses={404: {"description": "Not found"}},
)

def get_db() -> Session:
    """Dependency to get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", summary="Basic health check")
async def health_check() -> Dict[str, Any]:
    """
    Basic health check endpoint.

    Returns:
        Dict containing status and timestamp.
    """
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "service": "bank-statement-processor"
    }

@router.get("/detailed", summary="Detailed health check")
async def detailed_health_check(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """
    Detailed health check including database connectivity.

    Returns:
        Dict containing status of all components.
    """
    health_status = {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "service": "bank-statement-processor",
        "components": {}
    }

    try:
        # Check database connectivity
        db.execute(text("SELECT 1"))
        health_status["components"]["database"] = {
            "status": "healthy",
            "message": "Database connection successful"
        }
    except Exception as e:
        logger.error(f"Database health check failed: {e}")
        health_status["components"]["database"] = {
            "status": "unhealthy",
            "message": "Database connection failed"
        }
        health_status["status"] = "unhealthy"

    try:
        # Check that the main table can be queried (no row count: this endpoint is public)
        db.query(MillenniumTransactionCurated.id).limit(1).all()
        health_status["components"]["transactions_table"] = {
            "status": "healthy",
            "message": "Transactions table accessible"
        }
    except Exception as e:
        logger.error(f"Transactions table check failed: {e}")
        health_status["components"]["transactions_table"] = {
            "status": "unhealthy",
            "message": "Transactions table check failed"
        }
        health_status["status"] = "unhealthy"

    # Add more component checks as needed (Azure service, OpenAI, etc.)

    return health_status

@router.get("/ready", summary="Readiness check")
async def readiness_check(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """
    Readiness check to determine if the service is ready to accept traffic.

    Returns:
        Dict containing readiness status.
    """
    try:
        # Check critical dependencies
        db.execute(text("SELECT 1"))

        return {
            "status": "ready",
            "timestamp": datetime.utcnow().isoformat(),
            "message": "Service is ready to accept requests"
        }
    except Exception as e:
        logger.error(f"Readiness check failed: {e}")
        raise HTTPException(
            status_code=503,
            detail="Service is not ready"
        )
