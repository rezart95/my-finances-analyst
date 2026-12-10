"""
Configuration settings for the application.

This module centralizes all configuration variables, including environment variables,
constants, and settings used throughout the application.
"""

import os
from pathlib import Path
from typing import Optional
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv(Path(__file__).parent.parent.parent / ".env")

# Database Configuration
DATABASE_URI: Optional[str] = os.getenv("DATABASE_URI")

# Azure Document Intelligence Configuration
AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT: Optional[str] = os.getenv("AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT")
AZURE_DOCUMENT_INTELLIGENCE_KEY: Optional[str] = os.getenv("AZURE_DOCUMENT_INTELLIGENCE_KEY")

# Authentication Configuration
# SECRET_KEY signs the app's own JWTs. There is deliberately no default: a known
# fallback would let anyone forge a token for any email address.
SECRET_KEY: str = os.getenv("SECRET_KEY", "")
if len(SECRET_KEY) < 32:
    raise RuntimeError(
        "SECRET_KEY must be set to a random string of at least 32 characters "
        "(generate one with: python -c \"import secrets; print(secrets.token_urlsafe(48))\")."
    )
ALGORITHM: str = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

# Google OAuth Configuration
GOOGLE_CLIENT_ID: Optional[str] = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET: Optional[str] = os.getenv("GOOGLE_CLIENT_SECRET")

# OpenAI Configuration
OPENAI_API_KEY: Optional[str] = os.getenv("OPENAI_API_KEY")

# Application Settings
APP_TITLE: str = "Bank Statement Processor"
APP_VERSION: str = "1.0.0"
DEBUG_MODE: bool = os.getenv("DEBUG", "false").lower() == "true"

# File Paths
PROJECT_ROOT: Path = Path(__file__).parent.parent.parent
BACKEND_DIR: Path = PROJECT_ROOT / "backend"
STATIC_DIR: Path = BACKEND_DIR / "static"
SAVED_FILES_DIR: Path = PROJECT_ROOT / "saved_files"

# Processing Limits
MAX_FILES_PER_UPLOAD: int = int(os.getenv("MAX_FILES_PER_UPLOAD", "2"))
MAX_FILE_SIZE_MB: int = int(os.getenv("MAX_FILE_SIZE_MB", "10"))

# Data ownership
# Rows created before transactions carried an owner have user_email NULL and are
# visible to nobody. On startup they are assigned to this Google account email.
LEGACY_DATA_OWNER_EMAIL: str = os.getenv("LEGACY_DATA_OWNER_EMAIL", "").strip().lower()

# Who may write to the database (save transactions, re-categorise). Anyone can
# sign in and try reading a statement, but only these accounts can store data,
# so visitors never end up in the owner's analysis. Comma-separated; defaults to
# LEGACY_DATA_OWNER_EMAIL. Empty means nobody can write.
WRITE_ALLOWED_EMAILS: set[str] = {
    value.strip().lower()
    for value in os.getenv("WRITE_ALLOWED_EMAILS", LEGACY_DATA_OWNER_EMAIL).split(",")
    if value.strip()
}

# Beneficiary strings of the owner's own accounts (comma-separated): an
# "INTERNAL TRANSFER IN" from one of them is categorised as "Incoming Payment".
# Kept out of the code because these strings contain a home address.
OWN_ACCOUNT_BENEFICIARIES: list[str] = [
    value.strip()
    for value in os.getenv("OWN_ACCOUNT_BENEFICIARIES", "").split(",")
    if value.strip()
]

# CORS Settings
_default_cors_origins = [
    "http://localhost:3000",  # React dev server
    "http://127.0.0.1:3000",
]
_extra_cors_origins = [
    origin.strip()
    for origin in os.getenv("EXTRA_CORS_ORIGINS", "").split(",")
    if origin.strip()
]
ALLOWED_ORIGINS: list[str] = _default_cors_origins + _extra_cors_origins

# Azure Rate Limits (S0 tier)
AZURE_RATE_LIMIT_REQUESTS_PER_MINUTE: int = 100

# Database Connection Pool Settings
DB_POOL_SIZE: int = int(os.getenv("DB_POOL_SIZE", "5"))
DB_MAX_OVERFLOW: int = int(os.getenv("DB_MAX_OVERFLOW", "10"))

# Logging Configuration
LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")
LOG_FORMAT: str = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"

def validate_configuration() -> None:
    """
    Validate that all required configuration is present.

    Raises:
        ValueError: If required configuration is missing.
    """
    required_vars = [
        ("DATABASE_URI", DATABASE_URI),
        ("AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT", AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT),
        ("AZURE_DOCUMENT_INTELLIGENCE_KEY", AZURE_DOCUMENT_INTELLIGENCE_KEY),
    ]

    missing_vars = [name for name, value in required_vars if not value]

    if missing_vars:
        raise ValueError(
            f"Missing required environment variables: {', '.join(missing_vars)}. "
            "Please set them in your .env file or environment."
        )

    if GOOGLE_CLIENT_ID:
        masked_id = GOOGLE_CLIENT_ID[:5] + "..." + GOOGLE_CLIENT_ID[-5:]
        print(f"✅ Loaded Google Client ID: {masked_id}")
    else:
        print("⚠️  WARNING: GOOGLE_CLIENT_ID is not set")

    print("✅ Configuration validation passed")
