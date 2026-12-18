"""
Settings read from the environment (and the repo-root .env file in development).

DATABASE_URI is read by models/database.py, and the Azure and OpenAI keys by the
services that use them; this module holds the settings shared across routers.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv(Path(__file__).parent.parent.parent / ".env")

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
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")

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
