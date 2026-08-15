"""
Repository for the `drivers` collection.
All functions accept a Motor database instance and return plain dicts or
typed documents — no FastAPI / HTTP concerns here.
"""

from datetime import datetime, timezone

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.driver import DriverDocument

COLLECTION = "drivers"


async def upsert_driver(db: AsyncIOMotorDatabase, doc: DriverDocument) -> None:  # type: ignore[type-arg]
    """Insert or replace a driver document keyed by driver_id."""
    await db[COLLECTION].replace_one(
        {"driver_id": doc.driver_id},
        doc.model_dump(),
        upsert=True,
    )


async def get_driver(db: AsyncIOMotorDatabase, driver_id: str) -> dict | None:  # type: ignore[type-arg]
    """Return the raw driver document or None."""
    return await db[COLLECTION].find_one(
        {"driver_id": driver_id},
        {"_id": 0},
    )


async def list_drivers(db: AsyncIOMotorDatabase) -> list[dict]:  # type: ignore[type-arg]
    """Return all driver documents."""
    cursor = db[COLLECTION].find({}, {"_id": 0})
    return await cursor.to_list(length=100)


async def touch_driver(db: AsyncIOMotorDatabase, driver_id: str) -> None:  # type: ignore[type-arg]
    """Bump updated_at without changing any other field."""
    await db[COLLECTION].update_one(
        {"driver_id": driver_id},
        {"$set": {"updated_at": datetime.now(timezone.utc)}},
    )
