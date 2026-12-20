"""How many files each visitor account has had read on a given day (the demo allowance)."""
from sqlalchemy import Column, Date, Integer, String

from .database import Base


class VisitorFileRead(Base):
    __tablename__ = "visitor_file_reads"

    user_email = Column(String(255), primary_key=True)
    day = Column(Date, primary_key=True)
    files = Column(Integer, nullable=False, default=0)
