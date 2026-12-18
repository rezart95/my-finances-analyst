"""
Database configuration and setup for the application.

This module handles the SQLAlchemy database connection, including the declarative base for models and session management. 
It uses environment variables for configuration to keep sensitive data secure.
"""

import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv

# Load environment variables from a .env file
load_dotenv()

DATABASE_URI = os.getenv("DATABASE_URI")

if not DATABASE_URI:
    raise ValueError(
        "DATABASE_URI is not set in the environment variables. "
        "Please set it in the .env file or your environment."
    )


# Declarative base for all SQLAlchemy models
Base = declarative_base()

# Session factory for database interactions
# autocommit=False: Changes are not auto-committed
# autoflush=False: Changes are not auto-flushed to the database
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=None)

# Lazy-loaded engine to avoid connection at import time
_engine = None


def get_engine():
    """
    Get or create the database engine
    
    Returns:
        Engine: The SQLAlchemy engine instance 
        
    This function creates the engine only when the first called, improving startup performance
    """
    global _engine
    if _engine is None:
        # pool_pre_ping: MySQL drops connections idle past wait_timeout (8 h); test each one before reuse.
        _engine = create_engine(DATABASE_URI, echo=False, pool_pre_ping=True)
        SessionLocal.configure(bind=_engine)
    return _engine


def get_db():
    """
    Dependency function for Fast API to get database session
    
    Yields:
        Session: A SQLAlchemy session instance.
        
    Automatically closes the session after use
    """
    get_engine()  # binds SessionLocal on first use
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()