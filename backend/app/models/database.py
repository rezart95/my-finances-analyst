from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URI = os.getenv("DATABASE_URI")

if not DATABASE_URI:
    raise ValueError("DATABASE_URI is not set in the environment variables.")

# Create engine lazily to avoid connection at import time
_engine = None

def get_engine():
    global _engine
    if _engine is None:
        _engine = create_engine(DATABASE_URI, echo=True)
    return _engine

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=get_engine)
Base = declarative_base() 