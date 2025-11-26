"""
Authentication models for user management and JWT token handling.

This module contains Pydantic models for authentication requests and responses.
"""
from pydantic import BaseModel
from typing import Optional


class Token(BaseModel):
    """Token response model."""
    access_token: str
    token_type: str


class TokenData(BaseModel):
    """Token data model."""
    username: Optional[str] = None


class User(BaseModel):
    """User model."""
    username: str
    disabled: Optional[bool] = None


class UserInDB(User):
    """User in database model."""
    hashed_password: str


class LoginRequest(BaseModel):
    """Login request model."""
    username: str
    password: str


class GoogleLoginRequest(BaseModel):
    """Google login request model."""
    id_token: str