"""
Idempotent schema migrations run at startup.

The project has no migration framework, so each step here checks the live schema
before changing it and is safe to run on every boot.
"""
import logging

from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine

from ..config import LEGACY_DATA_OWNER_EMAIL
from .visitor_allowance import VisitorFileRead

logger = logging.getLogger(__name__)

TRANSACTION_TABLES = ("millennium_transactions_raw", "millennium_transactions_curated")


def ensure_user_email_columns(engine: Engine) -> None:
    """
    Give both transaction tables a user_email column and index, then assign rows
    that predate it to LEGACY_DATA_OWNER_EMAIL.

    Rows left with user_email NULL are visible to nobody, so a missing owner email
    hides old data instead of exposing it.
    """
    inspector = inspect(engine)
    existing_tables = set(inspector.get_table_names())

    with engine.begin() as connection:
        for table in TRANSACTION_TABLES:
            if table not in existing_tables:
                continue

            columns = {column["name"] for column in inspector.get_columns(table)}
            if "user_email" not in columns:
                logger.info(f"Adding user_email column to {table}")
                connection.execute(text(f"ALTER TABLE {table} ADD COLUMN user_email VARCHAR(255) NULL"))

            indexes = {index["name"] for index in inspector.get_indexes(table)}
            index_name = f"ix_{table}_user_email"
            if index_name not in indexes:
                connection.execute(text(f"CREATE INDEX {index_name} ON {table} (user_email)"))

            if LEGACY_DATA_OWNER_EMAIL:
                result = connection.execute(
                    text(f"UPDATE {table} SET user_email = :owner WHERE user_email IS NULL"),
                    {"owner": LEGACY_DATA_OWNER_EMAIL},
                )
                if result.rowcount:
                    logger.info(f"Assigned {result.rowcount} ownerless rows in {table} to the legacy data owner")
            else:
                orphaned = connection.execute(
                    text(f"SELECT COUNT(*) FROM {table} WHERE user_email IS NULL")
                ).scalar()
                if orphaned:
                    logger.warning(
                        f"{orphaned} rows in {table} have no owner and are hidden; "
                        "set LEGACY_DATA_OWNER_EMAIL to assign them"
                    )


def ensure_curated_raw_id(engine: Engine) -> None:
    """
    Give curated rows a unique raw_id column pointing at the raw row they came from.

    Rows that predate the column are linked once, by position within each user's rows
    (ordered by id), which is how they were paired when they were curated. The backfill
    runs only while no curated row is linked yet, so it is safe to retry after a failure.
    """
    table = "millennium_transactions_curated"
    inspector = inspect(engine)
    if table not in inspector.get_table_names():
        return

    with engine.begin() as connection:
        if "raw_id" not in {column["name"] for column in inspector.get_columns(table)}:
            logger.info("Adding raw_id column to millennium_transactions_curated")
            connection.execute(text(f"ALTER TABLE {table} ADD COLUMN raw_id INTEGER NULL"))
        if "ux_curated_raw_id" not in {index["name"] for index in inspector.get_indexes(table)}:
            connection.execute(text(f"CREATE UNIQUE INDEX ux_curated_raw_id ON {table} (raw_id)"))

    with engine.begin() as connection:
        if connection.execute(text(f"SELECT COUNT(*) FROM {table} WHERE raw_id IS NOT NULL")).scalar():
            return
        users = connection.execute(text(f"SELECT DISTINCT user_email FROM {table}")).scalars().all()
        linked = 0
        for user in users:
            owner = "user_email = :u" if user is not None else "user_email IS NULL"
            curated_ids = connection.execute(
                text(f"SELECT id FROM {table} WHERE {owner} ORDER BY id"), {"u": user}
            ).scalars().all()
            raw_ids = connection.execute(
                text(f"SELECT id FROM millennium_transactions_raw WHERE {owner} ORDER BY id"), {"u": user}
            ).scalars().all()
            pairs = [{"c": c, "r": r} for c, r in zip(curated_ids, raw_ids)]
            if pairs:
                connection.execute(text(f"UPDATE {table} SET raw_id = :r WHERE id = :c"), pairs)
                linked += len(pairs)
        if linked:
            logger.info(f"Linked {linked} existing curated rows to their raw rows")


def ensure_visitor_allowance_table(engine: Engine) -> None:
    """Create the table that counts visitors' daily file reads."""
    VisitorFileRead.__table__.create(engine, checkfirst=True)
