"""Health-check response model."""

from app.models.common import CamelModel


class ServiceStatus(CamelModel):
    status: str          # "ok" | "degraded" | "error"
    connected: bool


class HealthResponse(CamelModel):
    status: str          # "ok" | "degraded"
    version: str
    app_name: str
    database: ServiceStatus
