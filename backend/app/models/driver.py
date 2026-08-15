"""
Driver domain models.

DB document  → DriverDocument   (stored in MongoDB, snake_case)
API response → DriverOut         (camelCase, sent to frontend)
"""

from datetime import datetime, timezone
from pydantic import BaseModel, Field

from app.models.common import CamelModel


# ── MongoDB document ──────────────────────────────────────────────────────────

class DriverDocument(BaseModel):
    """Exact shape of a document in the `drivers` collection."""

    driver_id: str                   # e.g. "drv-027"
    name: str                        # "A. Driver"
    short_name: str                  # "A. DRIVER"
    number: int                      # 27
    team: str = ""
    nationality: str = ""

    # Vocal baseline — derived from historical radio data
    vocal_baseline: int              # calm/reference arousal score (0-100)
    baseline_laps: int = 0           # number of laps baseline was built from

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ── API response schema ───────────────────────────────────────────────────────

class DriverOut(CamelModel):
    """Sent to the frontend — camelCase, no internal timestamps."""

    driver_id: str
    name: str
    short_name: str
    number: int
    team: str
    nationality: str
    vocal_baseline: int
    baseline_laps: int
