"""
Repository for `laps` and `sectors` collections.
"""

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.telemetry import LapDocument, SectorDocument

LAPS_COL = "laps"
SECTORS_COL = "sectors"


# ── Laps ─────────────────────────────────────────────────────────────────────

async def upsert_lap(db: AsyncIOMotorDatabase, doc: LapDocument) -> None:  # type: ignore[type-arg]
    await db[LAPS_COL].replace_one(
        {"session_id": doc.session_id, "lap": doc.lap},
        doc.model_dump(),
        upsert=True,
    )


async def list_laps(
    db: AsyncIOMotorDatabase, session_id: str  # type: ignore[type-arg]
) -> list[dict]:
    cursor = db[LAPS_COL].find(
        {"session_id": session_id},
        {"_id": 0},
    ).sort("lap", 1)
    return await cursor.to_list(length=200)


# ── Sectors ───────────────────────────────────────────────────────────────────

async def upsert_sector(db: AsyncIOMotorDatabase, doc: SectorDocument) -> None:  # type: ignore[type-arg]
    await db[SECTORS_COL].replace_one(
        {"session_id": doc.session_id, "sector": doc.sector},
        doc.model_dump(),
        upsert=True,
    )


async def list_sectors(
    db: AsyncIOMotorDatabase, session_id: str  # type: ignore[type-arg]
) -> list[dict]:
    cursor = db[SECTORS_COL].find(
        {"session_id": session_id},
        {"_id": 0},
    ).sort("sector", 1)
    return await cursor.to_list(length=10)
