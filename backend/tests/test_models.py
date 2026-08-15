"""
Unit tests for DB models and API response schemas.
No MongoDB connection required — pure Pydantic validation.
"""

import pytest
from app.models.driver import DriverDocument, DriverOut
from app.models.session import SessionDocument, SectorTime
from app.models.radio_event import RadioEventDocument, RadioEventOut
from app.models.analysis import AnalysisResultDocument, CriticalEventDocument
from app.models.telemetry import LapDocument, SectorDocument
from app.services.seed import _waveform, SESSION_ID, DRIVER_ID


# ── Waveform helper ───────────────────────────────────────────────────────────

def test_waveform_length():
    wf = _waveform(1)
    assert len(wf) == 48

def test_waveform_values_in_range():
    for seed in range(1, 5):
        wf = _waveform(seed)
        assert all(0 <= v <= 100 for v in wf), f"seed={seed} has out-of-range values"

def test_waveform_deterministic():
    assert _waveform(1) == _waveform(1)


# ── DriverDocument ────────────────────────────────────────────────────────────

def test_driver_document_valid():
    d = DriverDocument(
        driver_id=DRIVER_ID,
        name="A. Driver",
        short_name="A. DRIVER",
        number=27,
        vocal_baseline=28,
    )
    assert d.driver_id == DRIVER_ID
    assert d.number == 27

def test_driver_out_camel_keys():
    d = DriverOut(
        driver_id=DRIVER_ID,
        name="A. Driver",
        short_name="A. DRIVER",
        number=27,
        team="",
        nationality="",
        vocal_baseline=28,
        baseline_laps=17,
    )
    serialised = d.model_dump(by_alias=True)
    assert "driverId" in serialised
    assert "vocalBaseline" in serialised


# ── SessionDocument ───────────────────────────────────────────────────────────

def test_session_document_valid():
    s = SessionDocument(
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
        sectors=[SectorTime(name="S1", time="24.118", delta=0.184)],
        current_vocal_state=82,
    )
    assert s.lap == 17
    assert len(s.sectors) == 1


# ── RadioEventDocument ────────────────────────────────────────────────────────

def test_radio_event_document_valid():
    ev = RadioEventDocument(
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
    )
    assert ev.severity == "CRITICAL"
    assert ev.turn == 7

def test_radio_event_null_turn():
    ev = RadioEventDocument(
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
    )
    assert ev.turn is None

def test_radio_event_out_camel_keys():
    out = RadioEventOut(
        id="ev-001",
        time="00:42:18",
        lap=17,
        transcript="Test",
        issue="Test",
        component="Test",
        location="Turn 7",
        turn=7,
        severity="CRITICAL",
        driver_state="High Arousal",
        vocal_state=82,
        baseline=28,
        lap_delta=3.8,
        duration=4.2,
        waveform=_waveform(1),
        probable_cause="",
        evidence=[],
        investigation=[],
    )
    serialised = out.model_dump(by_alias=True)
    assert "driverState" in serialised
    assert "lapDelta" in serialised
    assert "vocalState" in serialised


# ── AnalysisResultDocument ────────────────────────────────────────────────────

def test_analysis_result_defaults():
    doc = AnalysisResultDocument(
        analysis_id="anl-001",
        event_id="ev-001",
        session_id=SESSION_ID,
    )
    assert doc.status == "pending"
    assert doc.evidence == []
    assert doc.performance_impact == 0.0

def test_critical_event_document_valid():
    doc = CriticalEventDocument(
        event_id="ev-001",
        session_id=SESSION_ID,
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
    )
    assert doc.severity == "CRITICAL"
    assert doc.performance_impact == 3.8


# ── LapDocument ───────────────────────────────────────────────────────────────

def test_lap_document_valid():
    doc = LapDocument(
        session_id=SESSION_ID,
        lap=17,
        lap_time=76.9,
        delta=3.8,
        vocal_state=82,
        baseline=28,
        s1=24.69,
        s2=35.302,
        s3=17.552,
        event_severity="CRITICAL",
        speaking=4.2,
    )
    assert doc.lap == 17
    assert doc.event_severity == "CRITICAL"

def test_sector_document_valid():
    doc = SectorDocument(
        session_id=SESSION_ID,
        sector="S1",
        current=24.118,
        best=23.912,
        reference=23.98,
    )
    assert doc.sector == "S1"
