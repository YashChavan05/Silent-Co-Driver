"""
Repository for the `radio_events` collection.
"""

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.radio_event import RadioEventDocument, Severity

COLLECTION = "radio_events"


async def upsert_event(db: AsyncIOMotorDatabase, doc: RadioEventDocument) -> None:  # type: ignore[type-arg]
    await db[COLLECTION].replace_one(
        {"event_id": doc.event_id},
        doc.model_dump(),
        upsert=True,
    )


async def get_event(db: AsyncIOMotorDatabase, event_id: str) -> dict | None:  # type: ignore[type-arg]
    return await db[COLLECTION].find_one(
        {"event_id": event_id},
        {"_id": 0},
    )


async def list_events(
    db: AsyncIOMotorDatabase,  # type: ignore[type-arg]
    session_id: str | None = None,
    severity: Severity | None = None,
) -> list[dict]:
    """
    Return radio events, optionally filtered by session and/or severity.
    Ordered by lap descending (most recent first).
    """
    query: dict = {}
    if session_id:
        query["session_id"] = session_id
    if severity:
        query["severity"] = severity

    cursor = db[COLLECTION].find(query, {"_id": 0}).sort("lap", -1)
    return await cursor.to_list(length=200)


async def get_critical_event(
    db: AsyncIOMotorDatabase,  # type: ignore[type-arg]
    session_id: str,
) -> dict | None:
    """Return the single most-severe event in a session."""
    # Priority order: CRITICAL > HIGH > MEDIUM > LOW, then latest lap
    for sev in ("CRITICAL", "HIGH", "MEDIUM", "LOW"):
        doc = await db[COLLECTION].find_one(
            {"session_id": session_id, "severity": sev},
            {"_id": 0},
            sort=[("lap", -1)],
        )
        if doc:
            return doc
    return None


async def count_by_severity(
    db: AsyncIOMotorDatabase,  # type: ignore[type-arg]
    session_id: str,
) -> dict[str, int]:
    """Return {CRITICAL: n, HIGH: n, MEDIUM: n, LOW: n} for a session."""
    pipeline = [
        {"$match": {"session_id": session_id}},
        {"$group": {"_id": "$severity", "count": {"$sum": 1}}},
    ]
    result: dict[str, int] = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0}
    async for row in db[COLLECTION].aggregate(pipeline):
        result[row["_id"]] = row["count"]
    return result
