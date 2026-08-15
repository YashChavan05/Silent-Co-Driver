"""
AnalysisResult and CriticalEvent domain models.

DB documents → AnalysisResultDocument, CriticalEventDocument
API response → AnalysisResultOut, CriticalEventOut
"""

from datetime import datetime, timezone
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

from app.models.common import CamelModel
from app.models.radio_event import Severity


# ── AnalysisResult ────────────────────────────────────────────────────────────

AnalysisStatus = Literal["pending", "running", "complete", "error"]


class AnalysisResultDocument(BaseModel):
    """
    Stored in the `analysis_results` collection.
    One document per analysis job — links back to a RadioEvent.
    """

    # Suppress Pydantic's protected-namespace warning for model_used
    model_config = ConfigDict(protected_namespaces=())

    analysis_id: str         # e.g. "anl-001"
    event_id: str            # FK → radio_events.event_id
    session_id: str          # FK → sessions.session_id

    status: AnalysisStatus = "pending"

    # AI outputs (empty until the AI phase is implemented)
    evidence: list[str] = Field(default_factory=list)
    probable_cause: str = ""
    performance_impact: float = 0.0      # seconds, e.g. 3.8
    recommended_investigation: list[str] = Field(default_factory=list)

    # Job metadata
    model_used: str = ""     # e.g. "llama-3.3-70b-versatile"
    processing_ms: int = 0   # wall-clock time for the AI call

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: datetime | None = None


class AnalysisResultOut(CamelModel):
    """camelCase API response — CamelModel already suppresses model_ warning."""

    analysis_id: str
    event_id: str
    session_id: str
    status: AnalysisStatus
    evidence: list[str]
    probable_cause: str
    performance_impact: float
    recommended_investigation: list[str]
    model_used: str
    processing_ms: int


# ── CriticalEvent ─────────────────────────────────────────────────────────────

class CriticalEventDocument(BaseModel):
    """
    Stored in the `critical_events` collection.
    Denormalised view of the most severe events — used by the overview and
    live-analysis pages which need fast access to the top event.
    """

    event_id: str            # same as RadioEvent.event_id
    session_id: str
    analysis_id: str | None = None   # FK → analysis_results.analysis_id

    # Timing
    timestamp: str           # "00:42:18"
    lap: int

    # Location
    location: str            # "Turn 7"
    turn: int | None

    # Issue
    issue: str               # "Rear Grip Loss"
    severity: Severity

    # Driver state at time of event
    driver_state: str        # "High Arousal"
    vocal_state: int
    baseline: int

    # Performance
    performance_impact: float        # lap delta in seconds

    # AI summary (denormalised from AnalysisResult)
    probable_cause: str = ""
    recommendation: str = ""         # first investigation step

    # Original transcript
    transcript: str = ""

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CriticalEventOut(CamelModel):
    event_id: str
    session_id: str
    timestamp: str
    lap: int
    location: str
    turn: int | None
    issue: str
    severity: Severity
    driver_state: str
    vocal_state: int
    baseline: int
    performance_impact: float
    probable_cause: str
    recommendation: str
    transcript: str
