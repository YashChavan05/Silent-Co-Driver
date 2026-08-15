"""
Full analysis pipeline:

  audio bytes
      ↓
  Groq Whisper  →  transcript + duration
      ↓
  waveform generation (from audio bytes)
      ↓
  Groq Llama 3  →  issue, severity, vocal_state, evidence, etc.
      ↓
  Cloudinary    →  permanent audio URL
      ↓
  RadioEventDocument saved to MongoDB (with audio_url)
      ↓
  AnalysisResultDocument saved to MongoDB
      ↓  (if CRITICAL or HIGH)
  CriticalEventDocument saved to MongoDB
      ↓
  Returns RadioEventDocument
"""

import math
import uuid
from datetime import datetime, timezone

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.services.groq_service import transcribe_audio, analyse_transcript
from app.services.cloudinary_service import upload_audio as cloudinary_upload
from app.models.radio_event import RadioEventDocument
from app.models.analysis import AnalysisResultDocument, CriticalEventDocument
from app.repositories import radio_event_repo, analysis_repo, session_repo, driver_repo
from app.config import get_settings

settings = get_settings()


def _generate_waveform_from_bytes(audio_bytes: bytes, n: int = 48) -> list[int]:
    if not audio_bytes:
        return [50] * n
    chunk_size = max(1, len(audio_bytes) // n)
    values: list[int] = []
    for i in range(n):
        chunk = audio_bytes[i * chunk_size : (i + 1) * chunk_size]
        if not chunk:
            values.append(0)
            continue
        mean_abs = sum(abs(b - 128) for b in chunk) / len(chunk)
        values.append(max(5, min(100, int(mean_abs * 100 / 128))))
    return values


def _format_timestamp(dt: datetime) -> str:
    return dt.strftime("%H:%M:%S")


async def run_pipeline(
    db: AsyncIOMotorDatabase,  # type: ignore[type-arg]
    audio_bytes: bytes,
    filename: str,
    full_audio_bytes: bytes | None = None,
    session_id: str | None = None,
    lap: int = 1,
) -> RadioEventDocument:

    # ── 1. Resolve session + baseline ─────────────────────────────────────────
    sess = await (
        session_repo.get_session(db, session_id)
        if session_id
        else session_repo.get_active_session(db)
    )
    resolved_session_id = sess["session_id"] if sess else "sess-live"
    resolved_lap = sess["lap"] if sess else lap
    baseline = 28
    if sess:
        driver = await driver_repo.get_driver(db, sess["driver_id"])
        if driver:
            baseline = driver.get("vocal_baseline", 28)

    # ── 2. Transcribe ─────────────────────────────────────────────────────────
    transcription = await transcribe_audio(audio_bytes, filename)
    transcript: str = transcription["transcript"]
    duration: float = transcription["duration"]

    # ── 3. Waveform ───────────────────────────────────────────────────────────
    waveform_source = full_audio_bytes if full_audio_bytes else audio_bytes
    waveform = _generate_waveform_from_bytes(waveform_source)

    # ── 4. AI analysis ────────────────────────────────────────────────────────
    analysis = await analyse_transcript(transcript, baseline=baseline)

    # ── 5. Generate IDs + timestamp ───────────────────────────────────────────
    now = datetime.now(timezone.utc)
    event_id = f"ev-{uuid.uuid4().hex[:8]}"
    analysis_id = f"anl-{uuid.uuid4().hex[:8]}"

    # ── 6. Upload audio to Cloudinary ─────────────────────────────────────────
    audio_url = ""
    if settings.cloudinary_cloud_name and settings.cloudinary_api_key:
        try:
            # Upload the full file if available, otherwise the trimmed bytes
            upload_bytes = full_audio_bytes if full_audio_bytes else audio_bytes
            audio_url = await cloudinary_upload(upload_bytes, filename, event_id)
            print(f"[cloudinary] uploaded {event_id} → {audio_url}")
        except Exception as exc:
            # Non-fatal — analysis still saved, just without audio playback
            print(f"[cloudinary] upload failed for {event_id}: {exc}")

    # ── 7. Save RadioEvent to MongoDB ─────────────────────────────────────────
    event_doc = RadioEventDocument(
        event_id=event_id,
        session_id=resolved_session_id,
        timestamp=_format_timestamp(now),
        lap=resolved_lap,
        transcript=transcript,
        issue=analysis["issue"],
        component=analysis["component"],
        location=analysis["location"],
        turn=analysis["turn"],
        severity=analysis["severity"],
        driver_state=analysis["driver_state"],
        vocal_state=analysis["vocal_state"],
        baseline=baseline,
        lap_delta=analysis["lap_delta"],
        duration=duration,
        waveform=waveform,
        audio_url=audio_url,
        probable_cause=analysis["probable_cause"],
        evidence=analysis["evidence"],
        investigation=analysis["investigation"],
        created_at=now,
    )
    await radio_event_repo.upsert_event(db, event_doc)

    # ── 8. Save AnalysisResult ────────────────────────────────────────────────
    analysis_doc = AnalysisResultDocument(
        analysis_id=analysis_id,
        event_id=event_id,
        session_id=resolved_session_id,
        status="complete",
        evidence=analysis["evidence"],
        probable_cause=analysis["probable_cause"],
        performance_impact=analysis["lap_delta"],
        recommended_investigation=analysis["investigation"],
        model_used=analysis["model_used"],
        processing_ms=analysis["processing_ms"],
        created_at=now,
        completed_at=now,
    )
    await analysis_repo.upsert_analysis(db, analysis_doc)

    # ── 9. Save CriticalEvent (CRITICAL or HIGH only) ─────────────────────────
    if analysis["severity"] in ("CRITICAL", "HIGH"):
        critical_doc = CriticalEventDocument(
            event_id=event_id,
            session_id=resolved_session_id,
            analysis_id=analysis_id,
            timestamp=_format_timestamp(now),
            lap=resolved_lap,
            location=analysis["location"],
            turn=analysis["turn"],
            issue=analysis["issue"],
            severity=analysis["severity"],
            driver_state=analysis["driver_state"],
            vocal_state=analysis["vocal_state"],
            baseline=baseline,
            performance_impact=analysis["lap_delta"],
            probable_cause=analysis["probable_cause"],
            recommendation=analysis["investigation"][0] if analysis["investigation"] else "",
            transcript=transcript,
            created_at=now,
        )
        await analysis_repo.upsert_critical_event(db, critical_doc)

    # ── 10. Update session vocal state ────────────────────────────────────────
    if sess:
        await session_repo.update_session_lap(
            db,
            resolved_session_id,
            resolved_lap,
            sess.get("lap_time", "0:00.000"),
            analysis["vocal_state"],
        )

    return event_doc
