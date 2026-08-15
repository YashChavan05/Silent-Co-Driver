"""
RadioEvent domain models.

DB document  → RadioEventDocument
API response → RadioEventOut   (matches frontend `RadioEvent` type exactly)
"""

from datetime import datetime, timezone
from typing import Literal
from pydantic import BaseModel, Field

from app.models.common import CamelModel


Severity = Literal["CRITICAL", "HIGH", "MEDIUM", "LOW"]


# ── MongoDB document ──────────────────────────────────────────────────────────

class RadioEventDocument(BaseModel):
    """Document stored in the `radio_events` collection."""

    event_id: str            # e.g. "ev-001"
    session_id: str          # FK → sessions.session_id

    # Timing
    timestamp: str           # "00:42:18" (race elapsed HH:MM:SS)
    lap: int

    # Content
    transcript: str
    issue: str               # "Rear Grip Loss"
    component: str           # "Rear Axle / Tyres"
    location: str            # "Turn 7"
    turn: int | None         # corner number, None for straights

    # Classification
    severity: Severity
    driver_state: str        # "High Arousal"

    # Vocal analysis
    vocal_state: int         # arousal score 0–100
    baseline: int            # driver's baseline at time of event
    lap_delta: float         # seconds lost vs reference lap

    # Audio metadata
    duration: float          # clip length in seconds
    waveform: list[int]      # 48 amplitude values 0–100
    audio_url: str = ""      # Cloudinary CDN URL for real playback

    # AI analysis (populated after processing — can be empty initially)
    probable_cause: str = ""
    evidence: list[str] = Field(default_factory=list)
    investigation: list[str] = Field(default_factory=list)

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ── API response schema ───────────────────────────────────────────────────────

class RadioEventOut(CamelModel):
    """
    Sent to the frontend.
    Field names match the TypeScript `RadioEvent` type in demo-data.ts exactly.
    """

    id: str              # maps from event_id
    time: str            # maps from timestamp
    lap: int
    transcript: str
    issue: str
    component: str
    location: str
    turn: int | None
    severity: Severity
    driver_state: str
    vocal_state: int
    baseline: int
    lap_delta: float
    duration: float
    waveform: list[int]
    audio_url: str           # Cloudinary CDN URL — empty string if not available
    probable_cause: str
    evidence: list[str]
    investigation: list[str]
