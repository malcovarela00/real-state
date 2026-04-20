"""Create tables from models and align SQLite schema when tables already exist."""

import uuid
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import inspect, text
from sqlmodel import Session, SQLModel

from app.core.db import engine
from app.models import Item, PaymentCategory, Project, ProjectStatus, User  # noqa: F401


def _as_uuid(value: Any) -> uuid.UUID:
    if isinstance(value, uuid.UUID):
        return value
    if isinstance(value, bytes):
        return uuid.UUID(bytes=value)
    return uuid.UUID(str(value))


def _parse_category(raw: Any) -> PaymentCategory:
    if raw is None:
        return PaymentCategory.OTHER
    s = str(raw).strip()
    for member in PaymentCategory:
        if member.value == s:
            return member
    if s in PaymentCategory.__members__:
        return PaymentCategory[s]
    return PaymentCategory.OTHER


def _parse_dt(raw: Any) -> datetime:
    if raw is None:
        return datetime.now(timezone.utc)
    if isinstance(raw, datetime):
        return raw if raw.tzinfo else raw.replace(tzinfo=timezone.utc)
    return datetime.fromisoformat(str(raw).replace("Z", "+00:00"))


def _sqlite_rebuild_item_without_legacy_columns() -> None:
    """Recreate `item` without legacy columns (title/description/owner_id).

    SQLite `DROP COLUMN` can fail when old FK metadata references `owner_id`.
    """
    if not str(engine.url).startswith("sqlite"):
        return
    insp = inspect(engine)
    if "item" not in insp.get_table_names():
        return
    existing = {c["name"] for c in insp.get_columns("item")}
    legacy = {"owner_id", "title", "description"} & existing
    if not legacy:
        return
    with engine.begin() as conn:
        rows = conn.execute(text("SELECT * FROM item")).mappings().all()
        conn.execute(text("PRAGMA foreign_keys=OFF"))
        conn.execute(text("DROP TABLE item"))
        conn.execute(text("PRAGMA foreign_keys=ON"))
    Item.__table__.create(engine, checkfirst=True)
    with Session(engine) as session:
        for row in rows:
            d = dict(row)
            if d.get("project_id") is None:
                continue
            concept = (d.get("concept") or d.get("title") or "").strip() or "—"
            if d.get("payment_date") is not None:
                pay_dt = _parse_dt(d.get("payment_date"))
            elif d.get("created_at") is not None:
                pay_dt = _parse_dt(d.get("created_at"))
            else:
                pay_dt = datetime.now(timezone.utc)
            if d.get("created_at") is not None:
                created_at = _parse_dt(d.get("created_at"))
            else:
                created_at = None
            proj = session.get(Project, _as_uuid(d["project_id"]))
            if not proj:
                continue
            item = Item(
                id=_as_uuid(d["id"]),
                concept=concept,
                amount=float(d.get("amount") or 0),
                category=_parse_category(d.get("category")),
                payment_date=pay_dt,
                notes=d.get("notes"),
                project_id=_as_uuid(d["project_id"]),
                user_id=proj.owner_id,
                created_at=created_at,
            )
            session.add(item)
        session.commit()


def _sqlite_normalize_project_status_values() -> None:
    """Fix rows where `status` was stored as enum member name (e.g. IN_RENOVATION)."""
    if not str(engine.url).startswith("sqlite"):
        return
    insp = inspect(engine)
    if "project" not in insp.get_table_names():
        return
    with engine.begin() as conn:
        for member in ProjectStatus:
            conn.execute(
                text("UPDATE project SET status = :v WHERE status = :n"),
                {"v": member.value, "n": member.name},
            )


def _sqlite_normalize_item_category_values() -> None:
    """Fix rows where `category` was stored as enum member name (e.g. TRAVEL)."""
    if not str(engine.url).startswith("sqlite"):
        return
    insp = inspect(engine)
    if "item" not in insp.get_table_names():
        return
    cols = {c["name"] for c in insp.get_columns("item")}
    if "category" not in cols:
        return
    with engine.begin() as conn:
        for member in PaymentCategory:
            conn.execute(
                text("UPDATE item SET category = :v WHERE category = :n"),
                {"v": member.value, "n": member.name},
            )


def _sqlite_add_missing_columns() -> None:
    """SQLite: SQLModel.metadata.create_all does not ALTER existing tables.

    After model changes (e.g. Item.concept), old app.db files keep stale columns.
    Add any missing columns so the ORM matches the database.
    """
    if not str(engine.url).startswith("sqlite"):
        return
    table = Item.__table__
    insp = inspect(engine)
    if table.name not in insp.get_table_names():
        return
    existing = {c["name"] for c in insp.get_columns(table.name)}
    pending = [c for c in table.columns if c.name not in existing]
    if not pending:
        return
    had_title = "title" in existing
    added_concept = any(c.name == "concept" for c in pending)
    added_payment_date = any(c.name == "payment_date" for c in pending)
    has_created_at_col = "created_at" in existing or any(
        c.name == "created_at" for c in pending
    )
    has_or_adds_project_id = "project_id" in existing or any(
        c.name == "project_id" for c in pending
    )
    added_user_id = any(c.name == "user_id" for c in pending)
    with engine.begin() as conn:
        for column in pending:
            if column.primary_key:
                continue
            typ = column.type.compile(dialect=engine.dialect)
            stmt = f"ALTER TABLE {table.name} ADD COLUMN {column.name} {typ}"
            if column.nullable:
                stmt += " NULL"
            elif column.name == "concept":
                stmt += " NOT NULL DEFAULT ''"
            elif column.name == "amount":
                stmt += " NOT NULL DEFAULT 0"
            elif column.name == "category":
                stmt += " NOT NULL DEFAULT 'other'"
            elif column.name == "payment_date":
                # SQLite ADD COLUMN only allows constant defaults (not CURRENT_TIMESTAMP).
                stmt += " NOT NULL DEFAULT '1970-01-01 00:00:00'"
            elif column.name == "project_id":
                stmt += " NULL"
            else:
                stmt += " NULL"
            conn.execute(text(stmt))
        # Legacy rows: old "item" had title/description/owner_id; map title → concept.
        if had_title and added_concept:
            conn.execute(
                text(
                    f"UPDATE {table.name} SET concept = title "
                    "WHERE title IS NOT NULL AND title != ''"
                )
            )
        if added_payment_date:
            if has_created_at_col:
                conn.execute(
                    text(
                        f"UPDATE {table.name} SET payment_date = COALESCE("
                        "created_at, datetime('now')) "
                        f"WHERE payment_date = '1970-01-01 00:00:00'"
                    )
                )
            else:
                conn.execute(
                    text(
                        f"UPDATE {table.name} SET payment_date = datetime('now') "
                        f"WHERE payment_date = '1970-01-01 00:00:00'"
                    )
                )
        if has_or_adds_project_id:
            conn.execute(
                text(f"DELETE FROM {table.name} WHERE project_id IS NULL")
            )
        if added_user_id:
            conn.execute(
                text(
                    f"UPDATE {table.name} SET user_id = ("
                    "SELECT owner_id FROM project WHERE project.id = item.project_id"
                    ") WHERE user_id IS NULL AND project_id IS NOT NULL"
                )
            )
            conn.execute(text(f"DELETE FROM {table.name} WHERE user_id IS NULL"))


def main() -> None:
    SQLModel.metadata.create_all(engine)
    _sqlite_normalize_project_status_values()
    _sqlite_add_missing_columns()
    _sqlite_rebuild_item_without_legacy_columns()
    _sqlite_normalize_item_category_values()


if __name__ == "__main__":
    main()
