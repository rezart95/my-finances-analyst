"""
Authentication utilities for password hashing and JWT token creation.

This module provides utility functions for password hashing, verification, and JWT token generation.
"""
import hashlib
import secrets
from datetime import datetime, timedelta
from typing import Optional, Dict, Any

from jose import jwt

from ..config import SECRET_KEY, ALGORITHM


def hash_password(password: str, salt: Optional[str] = None) -> str:
    """Hash a password with salt."""
    if salt is None:
        salt = secrets.token_hex(16)
    return salt + ":" + hashlib.sha256((salt + password).encode()).hexdigest()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    try:
        salt, hash_value = hashed_password.split(":", 1)
        return hash_value == hashlib.sha256((salt + plain_password).encode()).hexdigest()
    except ValueError:
        return False


def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """Create JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt