"""
GET /api/events          — list radio events (optional ?severity= filter)
GET /api/events/{id}     — single event detail
GET /api/events/critical — top critical event for the active session
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.models.radio_event import RadioEventOut, Severity
from app.repositories import radio_event_repo, session_repo

router = APIRouter(tags=["events"])


def _to_out(doc: dict) -> RadioEventOut:
    return RadioEventOut(
        id=doc["event_id"],
        time=doc["timestamp"],
        lap=doc["lap"],
        transcript=doc["transcript"],
        issue=doc["issue"],
        component=doc["component"],
        location=doc["location"],
        turn=doc.get("turn"),
        severity=doc["severity"],
        driver_state=doc["driver_state"],
        vocal_state=doc["vocal_state"],
        baseline=doc["baseline"],
        lap_delta=doc["lap_delta"],
        duration=doc["duration"],
        waveform=doc["waveform"],
        audio_url=doc.get("audio_url", ""),
        probable_cause=doc.get("probable_cause", ""),
        evidence=doc.get("evidence", []),
        investigation=doc.get("investigation", []),
    )


@router.get(
    "/events/critical",
    response_model=RadioEventOut,
    summary="Top critical event for the active session",
)
async def get_critical_event(
    db: AsyncIOMotorDatabase = Depends(get_db),  # type: ignore[type-arg]
) -> RadioEventOut:
    sess = await session_repo.get_active_session(db)
    if not sess:
        raise HTTPException(status_code=404, detail="No active session found.")

    doc = await radio_event_repo.get_critical_event(db, sess["session_id"])
    if not doc:
        raise HTTPException(status_code=404, detail="No critical event found.")
    return _to_out(doc)


@router.get(
    "/events",
    response_model=list[RadioEventOut],
    summary="List radio events",
)
async def list_events(
    severity: Severity | None = Query(default=None, description="Filter by severity"),
    db: AsyncIOMotorDatabase = Depends(get_db),  # type: ignore[type-arg]
) -> list[RadioEventOut]:
    sess = await session_repo.get_active_session(db)
    session_id = sess["session_id"] if sess else None

    docs = await radio_event_repo.list_events(db, session_id=session_id, severity=severity)
    return [_to_out(d) for d in docs]


@router.get(
    "/events/{event_id}",
    response_model=RadioEventOut,
    summary="Get single radio event",
)
async def get_event(
    event_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),  # type: ignore[type-arg]
) -> RadioEventOut:
    doc = await radio_event_repo.get_event(db, event_id)
    if not doc:
        raise HTTPException(status_code=404, detail=f"Event '{event_id}' not found.")
    return _to_out(doc)
