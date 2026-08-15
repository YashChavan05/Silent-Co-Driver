"""
GET /api/telemetry/laps     — lap-by-lap data for the active session
GET /api/telemetry/sectors  — sector comparison for the active session
"""

from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.models.telemetry import LapDataOut, SectorComparisonOut
from app.repositories import telemetry_repo, session_repo

router = APIRouter(tags=["telemetry"])


@router.get(
    "/telemetry/laps",
    response_model=list[LapDataOut],
    summary="Lap-by-lap telemetry",
)
async def get_laps(
    db: AsyncIOMotorDatabase = Depends(get_db),  # type: ignore[type-arg]
) -> list[LapDataOut]:
    sess = await session_repo.get_active_session(db)
    if not sess:
        raise HTTPException(status_code=404, detail="No active session found.")

    docs = await telemetry_repo.list_laps(db, sess["session_id"])
    return [
        LapDataOut(
            lap=d["lap"],
            lap_time=d["lap_time"],
            delta=d["delta"],
            vocal_state=d["vocal_state"],
            baseline=d["baseline"],
            s1=d["s1"],
            s2=d["s2"],
            s3=d["s3"],
            event=d.get("event_severity"),
            speaking=d.get("speaking", 0.0),
        )
        for d in docs
    ]


@router.get(
    "/telemetry/sectors",
    response_model=list[SectorComparisonOut],
    summary="Sector comparison",
)
async def get_sectors(
    db: AsyncIOMotorDatabase = Depends(get_db),  # type: ignore[type-arg]
) -> list[SectorComparisonOut]:
    sess = await session_repo.get_active_session(db)
    if not sess:
        raise HTTPException(status_code=404, detail="No active session found.")

    docs = await telemetry_repo.list_sectors(db, sess["session_id"])
    return [
        SectorComparisonOut(
            sector=d["sector"],
            current=d["current"],
            best=d["best"],
            reference=d["reference"],
        )
        for d in docs
    ]
