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
from ..config import GOOGLE_CLIENT_ID, ACCESS_TOKEN_EXPIRE_MINUTES

# Configure logging
logger = logging.getLogger(__name__)

router = APIRouter()


def verify_google_token(id_token: str) -> Optional[Dict[str, Any]]:
    """
    Verify Google ID token with Google's tokeninfo endpoint.
    
    Args:
        id_token: Google ID token to verify
        
    Returns:
        User info dict if valid, None if invalid
    """
    try:
        logger.info(f"Verifying Google token for client ID: {GOOGLE_CLIENT_ID}")
        response = requests.get(f"https://oauth2.googleapis.com/tokeninfo?id_token={id_token}")
        logger.info(f"Google response status: {response.status_code}")
        
        if response.status_code != 200:
            logger.error(f"Google API returned error status: {response.status_code}")
            return None

        data = response.json()
        logger.info(f"Google token data received for user: {data.get('email', 'Unknown')}")

        if data.get("aud") != GOOGLE_CLIENT_ID:
            logger.error(f"Audience mismatch! Expected: {GOOGLE_CLIENT_ID}, Got: {data.get('aud')}")
            return None

        logger.info("Google token verification successful")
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
    logger.info("=== Google Login Request ===")
    logger.info(f"Received id_token of length: {len(request.id_token) if request.id_token else 0}")
    
    userinfo = verify_google_token(request.id_token)
    if not userinfo:
        logger.warning("Google token verification failed")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google ID token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_email = userinfo.get("email")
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
            "picture": user_picture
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