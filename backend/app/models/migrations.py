"""
Idempotent schema migrations run at startup.

The project has no migration framework, so each step here checks the live schema
before changing it and is safe to run on every boot.
"""
import logging

from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine

from ..config import LEGACY_DATA_OWNER_EMAIL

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
