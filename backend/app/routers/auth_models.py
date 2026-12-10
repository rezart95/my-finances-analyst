"""
Authentication models.

Google is the only sign-in method: the app exchanges a Google ID token for its
own JWT, whose subject is the user's verified email address.
"""
from pydantic import BaseModel


class User(BaseModel):
    """The signed-in user. username is the Google account email, lowercased."""
    username: str
    disabled: bool = False


class GoogleLoginRequest(BaseModel):
    """Google login request model."""
    id_token: str
