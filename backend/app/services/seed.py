"""
Database seed service.

Populates MongoDB with the Monaco demo session so every API endpoint
has real data to return without needing a live race feed.

This mirrors demo-data.ts exactly — same IDs, same values, same structure.
Safe to run multiple times (all writes are upserts).
"""

import math

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.driver import DriverDocument
from app.models.session import SessionDocument, SectorTime
from app.models.radio_event import RadioEventDocument
from app.models.analysis import AnalysisResultDocument, CriticalEventDocument
from app.models.telemetry import LapDocument, SectorDocument

from app.repositories import (
    driver_repo,
    session_repo,
    radio_event_repo,
    analysis_repo,
    telemetry_repo,
)

SESSION_ID = "sess-2024-monaco-r1"
DRIVER_ID = "drv-027"


# ── Helpers ───────────────────────────────────────────────────────────────────

def _waveform(seed: int) -> list[int]:
    """Reproduce the same waveform generator used in demo-data.ts."""
    return [
        round(
            (0.35 + 0.65 * abs(math.sin(i * 0.7 + seed) * math.cos(i * 0.21 + seed * 2)))
            * 100
        )
        for i in range(48)
    ]


# ── Seed functions ────────────────────────────────────────────────────────────

async def seed_driver(db: AsyncIOMotorDatabase) -> None:  # type: ignore[type-arg]
    doc = DriverDocument(
        driver_id=DRIVER_ID,
        name="A. Driver",
        short_name="A. DRIVER",
        number=27,
        team="Demo Racing",
        nationality="XX",
        vocal_baseline=28,
        baseline_laps=17,
    )
    await driver_repo.upsert_driver(db, doc)


async def seed_session(db: AsyncIOMotorDatabase) -> None:  # type: ignore[type-arg]
    doc = SessionDocument(
        session_id=SESSION_ID,
        driver_id=DRIVER_ID,
        race="RACE 01",
        circuit="MONACO CIRCUIT",
        lap=17,
        total_laps=57,
        position="P3",
        tyre="MEDIUM",
        tyre_age=12,
        temperature=26,
        lap_time="1:13.482",
        best_lap="1:12.108",
        sectors=[
            SectorTime(name="S1", time="24.118", delta=0.184),
            SectorTime(name="S2", time="31.902", delta=1.412),
            SectorTime(name="S3", time="17.462", delta=-0.062),
        ],
        current_vocal_state=82,
        status="active",
    )
    await session_repo.upsert_session(db, doc)


async def seed_radio_events(db: AsyncIOMotorDatabase) -> None:  # type: ignore[type-arg]
    events = [
        RadioEventDocument(
            event_id="ev-001",
            session_id=SESSION_ID,
            timestamp="00:42:18",
            lap=17,
            transcript="The rear is completely gone through Turn 7.",
            issue="Rear Grip Loss",
            component="Rear Axle / Tyres",
            location="Turn 7",
            turn=7,
            severity="CRITICAL",
            driver_state="High Arousal",
            vocal_state=82,
            baseline=28,
            lap_delta=3.8,
            duration=4.2,
            waveform=_waveform(1),
            probable_cause="Rear grip degradation",
            evidence=[
                "Driver reported issue: rear instability through Turn 7",
                "Driver-state deviation: +54 above vocal baseline",
                "Performance change: +3.8s lap delta versus reference lap",
                "Track location: Turn 7 (Sector 2, low-speed left)",
            ],
            investigation=[
                "Review rear tyre behaviour",
                "Analyse corner-exit telemetry",
                "Compare previous laps",
            ],
        ),
        RadioEventDocument(
            event_id="ev-002",
            session_id=SESSION_ID,
            timestamp="00:38:04",
            lap=15,
            transcript="Front is locking into Turn 9.",
            issue="Front Lockup",
            component="Front Brakes",
            location="Turn 9",
            turn=9,
            severity="HIGH",
            driver_state="Elevated",
            vocal_state=64,
            baseline=28,
            lap_delta=1.4,
            duration=3.1,
            waveform=_waveform(2),
            probable_cause="Front brake bias too far forward under heavy braking",
            evidence=[
                "Driver reported issue: front locking on entry",
                "Driver-state deviation: +36 above vocal baseline",
                "Performance change: +1.4s lap delta",
                "Track location: Turn 9 (Sector 2 braking zone)",
            ],
            investigation=[
                "Review front brake temperatures",
                "Check brake bias history",
                "Compare entry speed across laps",
            ],
        ),
        RadioEventDocument(
            event_id="ev-003",
            session_id=SESSION_ID,
            timestamp="00:31:56",
            lap=12,
            transcript="Tyres are sliding a lot.",
            issue="Tyre Sliding",
            component="Tyres",
            location="Turn 4",
            turn=4,
            severity="MEDIUM",
            driver_state="Slightly Elevated",
            vocal_state=47,
            baseline=28,
            lap_delta=0.7,
            duration=2.4,
            waveform=_waveform(3),
            probable_cause="Tyre surface overheating",
            evidence=[
                "Driver reported issue: general sliding",
                "Driver-state deviation: +19 above vocal baseline",
                "Performance change: +0.7s lap delta",
                "Track location: Turn 4 (Sector 1)",
            ],
            investigation=[
                "Review tyre surface temperatures",
                "Check stint degradation curve",
                "Compare with previous stint",
            ],
        ),
        RadioEventDocument(
            event_id="ev-004",
            session_id=SESSION_ID,
            timestamp="00:24:11",
            lap=9,
            transcript="Engine feels a bit flat.",
            issue="Power Drop",
            component="Power Unit",
            location="Back Straight",
            turn=None,
            severity="LOW",
            driver_state="Baseline",
            vocal_state=31,
            baseline=28,
            lap_delta=0.2,
            duration=2.0,
            waveform=_waveform(4),
            probable_cause="Deployment mapping variation",
            evidence=[
                "Driver reported issue: reduced straight-line performance",
                "Driver-state deviation: +3 (within baseline)",
                "Performance change: +0.2s lap delta",
                "Track location: Back Straight",
            ],
            investigation=[
                "Review ERS deployment trace",
                "Check fuel mixture setting",
                "Compare top speed by lap",
            ],
        ),
    ]
    for ev in events:
        await radio_event_repo.upsert_event(db, ev)


async def seed_analysis_results(db: AsyncIOMotorDatabase) -> None:  # type: ignore[type-arg]
    results = [
        AnalysisResultDocument(
            analysis_id="anl-001",
            event_id="ev-001",
            session_id=SESSION_ID,
            status="complete",
            evidence=[
                "Driver reported issue: rear instability through Turn 7",
                "Driver-state deviation: +54 above vocal baseline",
                "Performance change: +3.8s lap delta versus reference lap",
                "Track location: Turn 7 (Sector 2, low-speed left)",
            ],
            probable_cause="Rear grip degradation",
            performance_impact=3.8,
            recommended_investigation=[
                "Review rear tyre behaviour",
                "Analyse corner-exit telemetry",
                "Compare previous laps",
            ],
            model_used="demo-seed",
            processing_ms=0,
        ),
        AnalysisResultDocument(
            analysis_id="anl-002",
            event_id="ev-002",
            session_id=SESSION_ID,
            status="complete",
            evidence=[
                "Driver reported issue: front locking on entry",
                "Driver-state deviation: +36 above vocal baseline",
                "Performance change: +1.4s lap delta",
                "Track location: Turn 9 (Sector 2 braking zone)",
            ],
            probable_cause="Front brake bias too far forward under heavy braking",
            performance_impact=1.4,
            recommended_investigation=[
                "Review front brake temperatures",
                "Check brake bias history",
                "Compare entry speed across laps",
            ],
            model_used="demo-seed",
            processing_ms=0,
        ),
        AnalysisResultDocument(
            analysis_id="anl-003",
            event_id="ev-003",
            session_id=SESSION_ID,
            status="complete",
            evidence=[
                "Driver reported issue: general sliding",
                "Driver-state deviation: +19 above vocal baseline",
                "Performance change: +0.7s lap delta",
                "Track location: Turn 4 (Sector 1)",
            ],
            probable_cause="Tyre surface overheating",
            performance_impact=0.7,
            recommended_investigation=[
                "Review tyre surface temperatures",
                "Check stint degradation curve",
                "Compare with previous stint",
            ],
            model_used="demo-seed",
            processing_ms=0,
        ),
        AnalysisResultDocument(
            analysis_id="anl-004",
            event_id="ev-004",
            session_id=SESSION_ID,
            status="complete",
            evidence=[
                "Driver reported issue: reduced straight-line performance",
                "Driver-state deviation: +3 (within baseline)",
                "Performance change: +0.2s lap delta",
                "Track location: Back Straight",
            ],
            probable_cause="Deployment mapping variation",
            performance_impact=0.2,
            recommended_investigation=[
                "Review ERS deployment trace",
                "Check fuel mixture setting",
                "Compare top speed by lap",
            ],
            model_used="demo-seed",
            processing_ms=0,
        ),
    ]
    for r in results:
        await analysis_repo.upsert_analysis(db, r)


async def seed_critical_events(db: AsyncIOMotorDatabase) -> None:  # type: ignore[type-arg]
    # Only the CRITICAL event gets a CriticalEvent document
    doc = CriticalEventDocument(
        event_id="ev-001",
        session_id=SESSION_ID,
        analysis_id="anl-001",
        timestamp="00:42:18",
        lap=17,
        location="Turn 7",
        turn=7,
        issue="Rear Grip Loss",
        severity="CRITICAL",
        driver_state="High Arousal",
        vocal_state=82,
        baseline=28,
        performance_impact=3.8,
        probable_cause="Rear grip degradation",
        recommendation="Review rear tyre behaviour",
        transcript="The rear is completely gone through Turn 7.",
    )
    await analysis_repo.upsert_critical_event(db, doc)


async def seed_telemetry(db: AsyncIOMotorDatabase) -> None:  # type: ignore[type-arg]
    # Event map: lap → (lap_delta, vocal_state, speaking_duration, severity)
    event_map: dict[int, tuple[float, int, float, str]] = {
        17: (3.8, 82, 4.2, "CRITICAL"),
        15: (1.4, 64, 3.1, "HIGH"),
        12: (0.7, 47, 2.4, "MEDIUM"),
        9:  (0.2, 31, 2.0, "LOW"),
    }
    base_time = 73.1

    for i in range(17):
        lap = i + 1
        ev = event_map.get(lap)
        ev_delta = ev[0] if ev else 0.0
        ev_vocal = ev[1] if ev else None
        ev_speaking = ev[2] if ev else 0.0
        ev_severity = ev[3] if ev else None

        delta = (
            ev_delta
            + math.sin(lap * 1.4) * 0.18
            + (max(0, lap - 13) * 0.12)
        )
        vocal = min(
            95,
            round(26 + abs(math.sin(lap * 0.9)) * 8 + ((ev_vocal - 30) if ev_vocal else 0)),
        )

        doc = LapDocument(
            session_id=SESSION_ID,
            lap=lap,
            lap_time=round(base_time + delta, 3),
            delta=round(delta, 3),
            vocal_state=vocal,
            baseline=28,
            s1=round(24.0 + math.sin(lap) * 0.15 + ev_delta * 0.15, 3),
            s2=round(31.4 + math.cos(lap) * 0.2 + ev_delta * 0.6, 3),
            s3=round(17.4 + math.sin(lap * 0.5) * 0.1 + ev_delta * 0.25, 3),
            event_severity=ev_severity,  # type: ignore[arg-type]
            speaking=ev_speaking,
        )
        await telemetry_repo.upsert_lap(db, doc)

    # Sector comparison
    for sec in [
        SectorDocument(session_id=SESSION_ID, sector="S1", current=24.118, best=23.912, reference=23.98),
        SectorDocument(session_id=SESSION_ID, sector="S2", current=31.902, best=30.44,  reference=30.61),
        SectorDocument(session_id=SESSION_ID, sector="S3", current=17.462, best=17.402, reference=17.44),
    ]:
        await telemetry_repo.upsert_sector(db, sec)


# ── Main entry point ──────────────────────────────────────────────────────────

async def seed_all(db: AsyncIOMotorDatabase, *, verbose: bool = True) -> None:  # type: ignore[type-arg]
    """Run every seed step. Safe to call multiple times (idempotent)."""
    steps = [
        ("driver",          seed_driver),
        ("session",         seed_session),
        ("radio_events",    seed_radio_events),
        ("analysis",        seed_analysis_results),
        ("critical_events", seed_critical_events),
        ("telemetry",       seed_telemetry),
    ]
    for name, fn in steps:
        await fn(db)
        if verbose:
            print(f"  [seed] {name} ✓")
