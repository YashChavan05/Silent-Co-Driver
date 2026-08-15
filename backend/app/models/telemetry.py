"""
Telemetry models — lap data and sector comparison.
These are read-only computed views, not primary stored documents.
"""

from pydantic import BaseModel

from app.models.common import CamelModel
from app.models.radio_event import Severity


# ── MongoDB document ──────────────────────────────────────────────────────────

class LapDocument(BaseModel):
    """One row in the `laps` collection."""

    session_id: str
    lap: int
    lap_time: float          # seconds, e.g. 73.482
    delta: float             # vs reference lap
    vocal_state: int
    baseline: int
    s1: float
    s2: float
    s3: float
    event_severity: Severity | None = None   # severity if a radio event fired this lap
    speaking: float = 0.0                    # seconds of radio activity


class SectorDocument(BaseModel):
    """Sector comparison document — one per session."""

    session_id: str
    sector: str              # "S1" | "S2" | "S3"
    current: float
    best: float
    reference: float


# ── API response schemas ──────────────────────────────────────────────────────

class LapDataOut(CamelModel):
    """Matches the `lapData` array shape in demo-data.ts."""

    lap: int
    lap_time: float
    delta: float
    vocal_state: int
    baseline: int
    s1: float
    s2: float
    s3: float
    event: Severity | None   # renamed from event_severity for frontend compat
    speaking: float


class SectorComparisonOut(CamelModel):
    """Matches `sectorComparison` in demo-data.ts."""

    sector: str
    current: float
    best: float
    reference: float
