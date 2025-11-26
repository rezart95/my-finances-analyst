"""
Authentication dependencies for FastAPI dependency injection.

This module provides dependency functions for getting current user and active user.
"""
from fastapi import HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt

from .auth_models import User, TokenData
from .auth_db import get_user
from ..config import SECRET_KEY, ALGORITHM

# Security scheme
security = HTTPBearer()


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    """Get current authenticated user."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        auth_type: str = payload.get("auth_type", "regular")
        
        if username is None:
            raise credentials_exception
            
        # Handle Google users
        if auth_type == "google" or "@" in username:
            return User(username=username, disabled=False)
            
        # Handle regular users
        token_data = TokenData(username=username)
        user = get_user(username=token_data.username)
        if user is None:
            raise credentials_exception
        return User(username=user.username, disabled=user.disabled)
        
    except JWTError:
        raise credentials_exception


async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """Get current active user."""
    if current_user.disabled:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user