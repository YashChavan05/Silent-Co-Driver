"""
GET /api/session  — current active race session
"""

from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.models.session import SessionOut, SectorTime
from app.repositories import session_repo, driver_repo

router = APIRouter(tags=["session"])


@router.get(
    "/session",
    response_model=SessionOut,
    summary="Current race session",
)
async def get_session(db: AsyncIOMotorDatabase = Depends(get_db)) -> SessionOut:  # type: ignore[type-arg]
    sess = await session_repo.get_active_session(db)
    if not sess:
        raise HTTPException(status_code=404, detail="No active session found.")

    driver = await driver_repo.get_driver(db, sess["driver_id"])
    if not driver:
        raise HTTPException(status_code=404, detail=f"Driver {sess['driver_id']} not found.")

    return SessionOut(
        session_id=sess["session_id"],
        race=sess["race"],
        circuit=sess["circuit"],
        driver=f"#{driver['number']} {driver['short_name']}",
        driver_short=driver["short_name"],
        driver_number=driver["number"],
        lap=sess["lap"],
        total_laps=sess["total_laps"],
        position=sess["position"],
        tyre=sess["tyre"],
        tyre_age=sess["tyre_age"],
        temperature=sess["temperature"],
        lap_time=sess["lap_time"],
        best_lap=sess["best_lap"],
        sectors=[SectorTime(**s) for s in sess["sectors"]],
        current_vocal_state=sess["current_vocal_state"],
        baseline=driver["vocal_baseline"],
        status=sess["status"],
    )
