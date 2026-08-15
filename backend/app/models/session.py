"""
Session domain models.

DB document  → SessionDocument
API response → SessionOut   (matches the frontend `session` object shape)
"""

from datetime import datetime, timezone
from typing import Literal
from pydantic import BaseModel, Field

from app.models.common import CamelModel


# ── Sub-types ─────────────────────────────────────────────────────────────────

class SectorTime(BaseModel):
    """Sector time sub-document — matches frontend `session.sectors[]`."""

    name: str       # "S1" | "S2" | "S3"
    time: str       # "24.118"
    delta: float    # seconds vs reference, e.g. +0.184


SessionStatus = Literal["active", "finished", "suspended"]


# ── MongoDB document ──────────────────────────────────────────────────────────

class SessionDocument(BaseModel):
    """Document stored in the `sessions` collection."""

    session_id: str                  # e.g. "sess-2024-monaco-r1"
    driver_id: str                   # FK → drivers.driver_id

    race: str                        # "RACE 01"
    circuit: str                     # "MONACO CIRCUIT"

    lap: int                         # current/last recorded lap
    total_laps: int

    position: str                    # "P3"
    tyre: str                        # "MEDIUM"
    tyre_age: int                    # laps on current tyre
    temperature: int                 # track temp °C

    lap_time: str                    # "1:13.482"
    best_lap: str                    # "1:12.108"
    sectors: list[SectorTime] = Field(default_factory=list)

    current_vocal_state: int         # live value (0–100)
    status: SessionStatus = "active"

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ── API response schema ───────────────────────────────────────────────────────

class SessionOut(CamelModel):
    """
    Sent to the frontend.
    Field names mirror demo-data.ts `session` object exactly so the
    frontend can swap the import without changes.
    """

    session_id: str
    race: str
    circuit: str
    driver: str          # formatted "#27 A. DRIVER" — composed in the repo layer
    driver_short: str    # "A. DRIVER"
    driver_number: int
    lap: int
    total_laps: int
    position: str
    tyre: str
    tyre_age: int
    temperature: int
    lap_time: str
    best_lap: str
    sectors: list[SectorTime]
    current_vocal_state: int
    baseline: int        # from the driver's vocal_baseline
    status: SessionStatus
