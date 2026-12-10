"""
Google OAuth authentication router.

This module provides endpoints for Google OAuth login and client configuration.
"""
import logging
import requests
from typing import Optional, Dict, Any

from fastapi import APIRouter, HTTPException, status
from datetime import timedelta

from .auth_models import GoogleLoginRequest
from .auth_utils import create_access_token
from .auth_dependencies import can_write
from .auth_models import User
from ..config import GOOGLE_CLIENT_ID, ACCESS_TOKEN_EXPIRE_MINUTES

# Configure logging
logger = logging.getLogger(__name__)

router = APIRouter()


def verify_google_token(id_token: str) -> Optional[Dict[str, Any]]:
    """
    Verify a Google ID token with Google's tokeninfo endpoint.

    Google checks the signature and expiry; this function also requires the token
    to be issued for this app's client ID and to carry a verified email, because
    the email is the key that scopes every user's data.

    Args:
        id_token: Google ID token to verify

    Returns:
        Token claims if valid, None if invalid
    """
    try:
        response = requests.get(
            "https://oauth2.googleapis.com/tokeninfo",
            params={"id_token": id_token},
            timeout=10,
        )
        if response.status_code != 200:
            logger.warning(f"Google tokeninfo rejected the token: HTTP {response.status_code}")
            return None

        data = response.json()

        if not GOOGLE_CLIENT_ID or data.get("aud") != GOOGLE_CLIENT_ID:
            logger.warning("Google token audience does not match this app's client ID")
            return None

        if data.get("iss") not in ("accounts.google.com", "https://accounts.google.com"):
            logger.warning("Google token has an unexpected issuer")
            return None

        if str(data.get("email_verified")).lower() != "true" or not data.get("email"):
            logger.warning("Google token has no verified email")
            return None

        return data
    except Exception as e:
        logger.error(f"Error verifying Google token: {e}")
        return None


@router.post("/google", summary="Google OAuth login")
async def google_login(request: GoogleLoginRequest):
    """
    Authenticate user with Google OAuth and return JWT token.

    Args:
        request: Google login request with ID token

    Returns:
        JWT access token with user info
    """
    userinfo = verify_google_token(request.id_token)
    if not userinfo:
        logger.warning("Google token verification failed")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google ID token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_email = userinfo["email"].strip().lower()
    user_name = userinfo.get("name", user_email)
    user_picture = userinfo.get("picture", "")
    
    logger.info(f"✅ Google login successful for user: {user_email}")
    
    # Create JWT token for Google user
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user_email, "name": user_name, "auth_type": "google"},
        expires_delta=access_token_expires
    )

    # Return format that matches frontend expectations
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "email": user_email,
        "user": {
            "name": user_name,
            "email": user_email,
            "picture": user_picture,
            "can_save": can_write(User(username=user_email)),
        }
    }


@router.get("/google-client-config", summary="Get Google OAuth configuration")
async def get_google_client_config() -> Dict[str, str]:
    """
    Get Google OAuth client configuration for frontend.

    Returns:
        Google OAuth configuration
    """
    return {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": "http://localhost:3000",
        "scope": "openid email profile"
    }