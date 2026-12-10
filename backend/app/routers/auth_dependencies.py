"""
Authentication dependencies for FastAPI dependency injection.
"""
import jwt
from fastapi import HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from .auth_models import User
from ..config import SECRET_KEY, ALGORITHM, WRITE_ALLOWED_EMAILS

# Security scheme
security = HTTPBearer()


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    """Return the user named by a valid app JWT issued after Google sign-in."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            options={"require": ["exp", "sub"]},
        )
    except jwt.PyJWTError:
        raise credentials_exception

    email = payload.get("sub")
    if payload.get("auth_type") != "google" or not isinstance(email, str) or "@" not in email:
        raise credentials_exception

    return User(username=email.strip().lower())


async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """Get current active user."""
    if current_user.disabled:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user


def can_write(user: User) -> bool:
    """Whether this user may store data (see WRITE_ALLOWED_EMAILS)."""
    return user.username in WRITE_ALLOWED_EMAILS


async def require_writer(current_user: User = Depends(get_current_active_user)) -> User:
    """Allow the request only for accounts on the write allowlist."""
    if not can_write(current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Saving is turned off for this account: Statement Lens is a demo.",
        )
    return current_user
