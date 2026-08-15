"""
Repository for the `sessions` collection.
"""

from datetime import datetime, timezone

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.session import SessionDocument, SessionStatus

COLLECTION = "sessions"


async def upsert_session(db: AsyncIOMotorDatabase, doc: SessionDocument) -> None:  # type: ignore[type-arg]
    await db[COLLECTION].replace_one(
        {"session_id": doc.session_id},
        doc.model_dump(),
        upsert=True,
    )


async def get_session(db: AsyncIOMotorDatabase, session_id: str) -> dict | None:  # type: ignore[type-arg]
    return await db[COLLECTION].find_one(
        {"session_id": session_id},
        {"_id": 0},
    )


async def get_active_session(db: AsyncIOMotorDatabase) -> dict | None:  # type: ignore[type-arg]
    """Return the most recently updated active session."""
    return await db[COLLECTION].find_one(
        {"status": "active"},
        {"_id": 0},
        sort=[("updated_at", -1)],
    )


async def set_session_status(
    db: AsyncIOMotorDatabase,  # type: ignore[type-arg]
    session_id: str,
    status: SessionStatus,
) -> None:
    await db[COLLECTION].update_one(
        {"session_id": session_id},
        {"$set": {"status": status, "updated_at": datetime.now(timezone.utc)}},
    )


async def update_session_lap(
    db: AsyncIOMotorDatabase,  # type: ignore[type-arg]
    session_id: str,
    lap: int,
    lap_time: str,
    current_vocal_state: int,
) -> None:
    await db[COLLECTION].update_one(
        {"session_id": session_id},
        {
            "$set": {
                "lap": lap,
                "lap_time": lap_time,
                "current_vocal_state": current_vocal_state,
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )
