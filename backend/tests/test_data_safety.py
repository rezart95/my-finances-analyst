"""
Tests for the code that keeps each user's data private and correct.

Run from backend/:  pip install -r requirements-dev.txt && python -m pytest tests
Uses an in-memory SQLite database; no MySQL, Azure or OpenAI needed.
"""
import os

# Settings are read at import time, so they are set before any app import.
os.environ["DATABASE_URI"] = "sqlite://"
os.environ["SECRET_KEY"] = "test-secret-key-that-is-at-least-32-characters"
os.environ["WRITE_ALLOWED_EMAILS"] = "owner@example.com"
os.environ.pop("OPENAI_API_KEY", None)

from datetime import date

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.models.database import Base
from app.models.transaction_raw import MillenniumTransactionRaw
from app.models.transaction_curated import MillenniumTransactionCurated
from app.routers import documents, files, transactions
from app.routers.auth_models import User
from app.services import user_files
from app.services.transaction_curator import curate_transactions

OWNER = User(username="owner@example.com")
VISITOR = User(username="visitor@example.com")


@pytest.fixture
def db():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    yield session
    session.close()


@pytest.fixture
def files_root(tmp_path, monkeypatch):
    monkeypatch.setattr(user_files, "SAVED_FILES_ROOT", tmp_path)
    return tmp_path


def add_raw(db, email, description, amount):
    db.add(MillenniumTransactionRaw(user_email=email, transaction_date=date(2021, 3, 1),
                                    description=description, amount_posted=amount))
    db.commit()


def test_a_user_can_only_open_their_own_export_files(files_root):
    (user_files.user_files_dir(OWNER.username) / "mine.csv").write_text("A\n1\n")
    (user_files.user_files_dir(VISITOR.username) / "theirs.csv").write_text("A\n1\n")

    assert user_files.resolve_user_file(OWNER.username, "mine.csv").name == "mine.csv"
    for name in ("theirs.csv", "../mine.csv", "..\\mine.csv", "a/mine.csv", "mine.txt", ""):
        with pytest.raises(HTTPException) as err:
            user_files.resolve_user_file(VISITOR.username if name != "theirs.csv" else OWNER.username, name)
        assert err.value.status_code == 404


def test_transactions_are_returned_only_to_their_owner(db):
    add_raw(db, OWNER.username, "LIDL", -20.0)
    add_raw(db, VISITOR.username, "ZABKA", -5.0)
    curate_transactions(db, OWNER.username)
    curate_transactions(db, VISITOR.username)

    owner_rows = transactions.get_curated_transactions(current_user=OWNER, db=db)
    assert [row["description"] for row in owner_rows] == ["LIDL"]
    assert transactions.get_curated_transactions(current_user=User(username="nobody@example.com"), db=db) == []


def test_curating_twice_adds_nothing(db):
    add_raw(db, OWNER.username, "LIDL", -20.0)
    add_raw(db, OWNER.username, "SALARY", 1000.0)
    curate_transactions(db, OWNER.username)
    curate_transactions(db, OWNER.username)

    curated = db.query(MillenniumTransactionCurated).filter_by(user_email=OWNER.username).all()
    assert len(curated) == 2
    assert {(c.description, c.amount_spent, c.amount_received) for c in curated} == {("LIDL", 20.0, None), ("SALARY", None, 1000.0)}


def test_saving_a_table_stores_rows_under_the_signed_in_owner_only(db):
    payload = {"columns": ["TRANSACTION DATE", "DESCRIPTION", "AMOUNT POSTED", "USER EMAIL"],
               "rows": [["2021-03-01", "LIDL", "-20.00", "attacker@example.com"]]}
    files.save_table(payload=payload, current_user=OWNER, db=db)

    raw = db.query(MillenniumTransactionRaw).one()
    assert (raw.user_email, raw.amount_posted, raw.transaction_date) == (OWNER.username, -20.0, date(2021, 3, 1))
    assert db.query(MillenniumTransactionCurated).filter_by(user_email=OWNER.username).count() == 1


def test_visitors_have_a_daily_reading_allowance_and_writers_do_not(monkeypatch):
    monkeypatch.setattr(documents, "_visitor_files_read", {})
    documents.charge_visitor_allowance(VISITOR, documents.VISITOR_FILES_PER_DAY)
    with pytest.raises(HTTPException) as err:
        documents.charge_visitor_allowance(VISITOR, 1)
    assert err.value.status_code == 429

    for _ in range(documents.VISITOR_FILES_PER_DAY + 1):
        documents.charge_visitor_allowance(OWNER, 2)  # never refused


def test_the_ai_prompt_lists_every_category(monkeypatch):
    from app.services import transaction_categorizer as tc

    sent = {}

    class FakeClient:
        def __init__(self, api_key):
            self.chat = self
            self.completions = self

        def create(self, messages, **kwargs):
            sent["prompt"] = messages[-1]["content"]
            message = type("M", (), {"content": "Groceries"})
            return type("R", (), {"choices": [type("C", (), {"message": message})]})

    monkeypatch.setattr(tc.openai, "OpenAI", FakeClient)
    categorizer = tc.TransactionCategorizer()
    categorizer._categorize_by_ai("SOME SHOP")
    assert all(category in sent["prompt"] for category in categorizer.category_mappings)
