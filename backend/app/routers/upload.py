"""
POST /api/upload   — accept an audio file, run the full AI pipeline,
                     return the resulting RadioEvent JSON.

This is the main entry point that replaces demo data with real analysis.
"""

import os

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.config import get_settings
from app.database import get_db
from app.models.radio_event import RadioEventOut
from app.services.analysis_pipeline import run_pipeline

router = APIRouter(tags=["upload"])
settings = get_settings()

# 100 MB limit — covers large audio files
MAX_FILE_SIZE = 100 * 1024 * 1024

ALLOWED_TYPES = {
    "audio/mpeg", "audio/mp3",
    "audio/mp4", "audio/x-m4a",
    "audio/wav", "audio/x-wav",
    "audio/webm",
    "audio/ogg",
    "audio/flac",
    "audio/x-flac",
    "application/octet-stream",  # some browsers send this for audio
}

ALLOWED_EXTENSIONS = {".mp3", ".mp4", ".m4a", ".wav", ".webm", ".ogg", ".flac"}


@router.post(
    "/upload",
    response_model=RadioEventOut,
    summary="Upload driver radio audio for AI analysis",
    description=(
        "Accepts an audio file (mp3, wav, m4a, webm, ogg, flac). "
        "Transcribes with Groq Whisper, analyses with Llama 3, "
        "saves to MongoDB and returns a complete RadioEvent."
    ),
)
async def upload_audio(
    file: UploadFile = File(..., description="Audio file to analyse"),
    lap: int = Form(default=1, description="Current lap number"),
    session_id: str = Form(default="", description="Session ID (optional, uses active session)"),
    db: AsyncIOMotorDatabase = Depends(get_db),  # type: ignore[type-arg]
) -> RadioEventOut:

    # ── Validate Groq key ─────────────────────────────────────────────────────
    if not settings.groq_api_key:
        raise HTTPException(
            status_code=503,
            detail="Groq API key not configured. Set GROQ_API_KEY in .env",
        )

    # ── Validate file ─────────────────────────────────────────────────────────
    filename = file.filename or "audio.mp3"
    ext = os.path.splitext(filename)[1].lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    # Read file into memory
    audio_bytes = await file.read()

    if len(audio_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(audio_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"File too large ({len(audio_bytes) // 1024 // 1024}MB). Maximum is 25MB.",
        )

    # ── Run pipeline ──────────────────────────────────────────────────────────
    # Groq Whisper has a 25MB per-request limit.
    # Trim the audio bytes if needed — first 25MB covers several minutes of speech.
    GROQ_MAX = 25 * 1024 * 1024
    audio_to_send = audio_bytes[:GROQ_MAX] if len(audio_bytes) > GROQ_MAX else audio_bytes

    try:
        event_doc = await run_pipeline(
            db=db,
            audio_bytes=audio_to_send,
            filename=filename,
            full_audio_bytes=audio_bytes,  # use full file for waveform
            session_id=session_id or None,
            lap=lap,
        )
    except Exception as exc:
        # Surface a readable error rather than a generic 500
        raise HTTPException(
            status_code=500,
            detail=f"Analysis pipeline failed: {exc}",
        ) from exc

    # ── Return as RadioEventOut (camelCase, frontend-compatible) ──────────────
    return RadioEventOut(
        id=event_doc.event_id,
        time=event_doc.timestamp,
        lap=event_doc.lap,
        transcript=event_doc.transcript,
        issue=event_doc.issue,
        component=event_doc.component,
        location=event_doc.location,
        turn=event_doc.turn,
        severity=event_doc.severity,
        driver_state=event_doc.driver_state,
        vocal_state=event_doc.vocal_state,
        baseline=event_doc.baseline,
        lap_delta=event_doc.lap_delta,
        duration=event_doc.duration,
        waveform=event_doc.waveform,
        audio_url=event_doc.audio_url,
        probable_cause=event_doc.probable_cause,
        evidence=event_doc.evidence,
        investigation=event_doc.investigation,
    )
