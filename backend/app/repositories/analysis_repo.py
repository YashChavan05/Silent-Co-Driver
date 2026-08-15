"""
Repository for `analysis_results` and `critical_events` collections.
"""

from datetime import datetime, timezone

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.analysis import AnalysisResultDocument, CriticalEventDocument

ANALYSIS_COL = "analysis_results"
CRITICAL_COL = "critical_events"


# ── AnalysisResult ────────────────────────────────────────────────────────────

async def upsert_analysis(
    db: AsyncIOMotorDatabase, doc: AnalysisResultDocument  # type: ignore[type-arg]
) -> None:
    await db[ANALYSIS_COL].replace_one(
        {"analysis_id": doc.analysis_id},
        doc.model_dump(),
        upsert=True,
    )


async def get_analysis(
    db: AsyncIOMotorDatabase, analysis_id: str  # type: ignore[type-arg]
) -> dict | None:
    return await db[ANALYSIS_COL].find_one(
        {"analysis_id": analysis_id},
        {"_id": 0},
    )


async def get_analysis_by_event(
    db: AsyncIOMotorDatabase, event_id: str  # type: ignore[type-arg]
) -> dict | None:
    return await db[ANALYSIS_COL].find_one(
        {"event_id": event_id},
        {"_id": 0},
    )


async def set_analysis_complete(
    db: AsyncIOMotorDatabase,  # type: ignore[type-arg]
    analysis_id: str,
    evidence: list[str],
    probable_cause: str,
    performance_impact: float,
    recommended_investigation: list[str],
    model_used: str,
    processing_ms: int,
) -> None:
    await db[ANALYSIS_COL].update_one(
        {"analysis_id": analysis_id},
        {
            "$set": {
                "status": "complete",
                "evidence": evidence,
                "probable_cause": probable_cause,
                "performance_impact": performance_impact,
                "recommended_investigation": recommended_investigation,
                "model_used": model_used,
                "processing_ms": processing_ms,
                "completed_at": datetime.now(timezone.utc),
            }
        },
    )


# ── CriticalEvent ─────────────────────────────────────────────────────────────

async def upsert_critical_event(
    db: AsyncIOMotorDatabase, doc: CriticalEventDocument  # type: ignore[type-arg]
) -> None:
    await db[CRITICAL_COL].replace_one(
        {"event_id": doc.event_id},
        doc.model_dump(),
        upsert=True,
    )


async def get_critical_event(
    db: AsyncIOMotorDatabase, event_id: str  # type: ignore[type-arg]
) -> dict | None:
    return await db[CRITICAL_COL].find_one(
        {"event_id": event_id},
        {"_id": 0},
    )


async def get_top_critical_event(
    db: AsyncIOMotorDatabase, session_id: str  # type: ignore[type-arg]
) -> dict | None:
    """Return the CRITICAL-severity critical event for the session."""
    return await db[CRITICAL_COL].find_one(
        {"session_id": session_id, "severity": "CRITICAL"},
        {"_id": 0},
        sort=[("lap", -1)],
    )


async def list_critical_events(
    db: AsyncIOMotorDatabase, session_id: str  # type: ignore[type-arg]
) -> list[dict]:
    cursor = db[CRITICAL_COL].find(
        {"session_id": session_id},
        {"_id": 0},
    ).sort("lap", -1)
    return await cursor.to_list(length=50)
