"""
JWT creation for the app's own access tokens.
"""
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

import jwt

from ..config import SECRET_KEY, ALGORITHM


def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """Create a signed JWT access token."""
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
