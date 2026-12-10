"""
Per-user storage for exported CSV files.

Each user's exports live in their own subdirectory of saved_files/, named by a
hash of their email so the folder name does not reveal the address. Download and
table endpoints only ever look inside the caller's folder.
"""
import hashlib
import re
from pathlib import Path

from fastapi import HTTPException

SAVED_FILES_ROOT = Path(__file__).parent.parent.parent / "saved_files"

_SAFE_FILENAME = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]{0,200}\.csv")


def user_files_dir(user_email: str) -> Path:
    """Return (and create) the export folder that belongs to this user."""
    digest = hashlib.sha256(user_email.strip().lower().encode("utf-8")).hexdigest()[:32]
    directory = SAVED_FILES_ROOT / digest
    directory.mkdir(parents=True, exist_ok=True)
    return directory


def safe_stem(original_filename: str) -> str:
    """Turn an uploaded file's name into a short, filesystem-safe stem."""
    stem = Path(original_filename or "statement").stem
    stem = re.sub(r"[^A-Za-z0-9_-]", "_", stem).strip("_")
    return (stem or "statement")[:60]


def resolve_user_file(user_email: str, filename: str) -> Path:
    """
    Return the path of one of this user's exports.

    Raises 404 for names that are not plain CSV filenames or that do not exist,
    so a request can never reach a file outside the user's own folder.
    """
    if not _SAFE_FILENAME.fullmatch(filename or ""):
        raise HTTPException(status_code=404, detail="File not found")

    directory = user_files_dir(user_email)
    path = (directory / filename).resolve()
    if path.parent != directory.resolve() or not path.is_file():
        raise HTTPException(status_code=404, detail="File not found")
    return path
