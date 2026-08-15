"""
GET /api/health

Returns the overall API status and the MongoDB connection state.
Never raises — always returns a 200 so the frontend can check
the `status` field to know if anything is degraded.
"""

from fastapi import APIRouter
from app.config import get_settings
from app.database import ping_db
from app.models.health import HealthResponse, ServiceStatus

router = APIRouter(tags=["health"])
settings = get_settings()


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="API health check",
    description="Returns API version and MongoDB connection status.",
)
async def health() -> HealthResponse:
    db_ok = await ping_db()

    db_status = ServiceStatus(
        status="ok" if db_ok else "error",
        connected=db_ok,
    )

    overall = "ok" if db_ok else "degraded"

    return HealthResponse(
        status=overall,
        version=settings.app_version,
        app_name=settings.app_name,
        database=db_status,
    )
