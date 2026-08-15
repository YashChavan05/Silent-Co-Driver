"""
Groq service — Whisper transcription + Llama 3 structured analysis.

Two responsibilities:
1. transcribe_audio()  — send audio bytes to Whisper, get transcript + duration
2. analyse_transcript() — send transcript to Llama 3, get structured JSON analysis
"""

import json
import time
from pathlib import Path

from groq import AsyncGroq

from app.config import get_settings

settings = get_settings()

# Llama model to use for analysis
ANALYSIS_MODEL = "llama-3.3-70b-versatile"
WHISPER_MODEL = "whisper-large-v3"

# System prompt — instructs Llama to return strict JSON matching RadioEvent fields
ANALYSIS_SYSTEM_PROMPT = """You are an expert F1 race engineer AI assistant analysing driver radio communications.

Given a driver radio transcript, extract structured race engineering intelligence.

Return ONLY valid JSON with exactly these fields (no extra text, no markdown):
{
  "issue": "short issue label, e.g. Rear Grip Loss",
  "component": "affected component, e.g. Rear Axle / Tyres",
  "location": "track location, e.g. Turn 7 or Back Straight",
  "turn": null or integer corner number,
  "severity": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
  "driver_state": "one of: High Arousal | Elevated | Slightly Elevated | Baseline | Calm",
  "vocal_state": integer 0-100 (arousal/stress score based on language urgency),
  "lap_delta": float seconds of estimated performance loss (e.g. 3.8),
  "probable_cause": "one sentence technical explanation",
  "evidence": ["bullet 1", "bullet 2", "bullet 3", "bullet 4"],
  "investigation": ["step 1", "step 2", "step 3"]
}

Severity guidelines:
- CRITICAL: safety risk, major performance loss (>2s), driver highly distressed
- HIGH: significant issue, 1-2s loss, elevated driver state
- MEDIUM: noticeable issue, 0.5-1s loss, slightly elevated
- LOW: minor issue, <0.5s loss, driver near baseline

Vocal state score guidelines:
- 80-100: extreme urgency, panic, fear
- 60-79: clearly elevated, frustrated, worried
- 40-59: noticeably concerned
- 20-39: slightly above calm
- 0-19: calm, baseline

Driver state must match vocal_state range:
- 70+: High Arousal
- 50-69: Elevated
- 30-49: Slightly Elevated
- 20-29: Baseline
- 0-19: Calm

Evidence must include 4 items covering: driver report, driver state deviation, performance change, track location.
Investigation must include 3 actionable engineering steps.
"""


async def transcribe_audio(audio_bytes: bytes, filename: str) -> dict:
    """
    Send audio to Groq Whisper.
    Returns: { transcript, duration, language }
    """
    client = AsyncGroq(api_key=settings.groq_api_key)

    # Groq requires a file-like tuple: (filename, bytes, content_type)
    suffix = Path(filename).suffix.lower() or ".mp3"
    content_type_map = {
        ".mp3": "audio/mpeg",
        ".mp4": "audio/mp4",
        ".m4a": "audio/mp4",
        ".wav": "audio/wav",
        ".webm": "audio/webm",
        ".ogg": "audio/ogg",
        ".flac": "audio/flac",
    }
    content_type = content_type_map.get(suffix, "audio/mpeg")

    response = await client.audio.transcriptions.create(
        model=WHISPER_MODEL,
        file=(filename, audio_bytes, content_type),
        response_format="verbose_json",  # includes duration and language
        language="en",
    )

    # verbose_json returns an object with .text, .duration, .language
    transcript = response.text.strip()
    duration = getattr(response, "duration", 3.0) or 3.0
    language = getattr(response, "language", "en") or "en"

    return {
        "transcript": transcript,
        "duration": float(duration),
        "language": language,
    }


async def analyse_transcript(transcript: str, baseline: int = 28) -> dict:
    """
    Send transcript to Llama 3 for structured race engineering analysis.
    Returns parsed dict matching RadioEvent analysis fields.
    """
    client = AsyncGroq(api_key=settings.groq_api_key)

    user_prompt = (
        f"Driver radio transcript: \"{transcript}\"\n"
        f"Driver vocal baseline score: {baseline} (calm reference)\n\n"
        "Analyse this radio message and return the JSON analysis."
    )

    t_start = time.monotonic()
    response = await client.chat.completions.create(
        model=ANALYSIS_MODEL,
        messages=[
            {"role": "system", "content": ANALYSIS_SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.1,   # low temp for consistent structured output
        max_tokens=1024,
        response_format={"type": "json_object"},
    )
    processing_ms = int((time.monotonic() - t_start) * 1000)

    raw = response.choices[0].message.content or "{}"

    try:
        analysis = json.loads(raw)
    except json.JSONDecodeError:
        # Fallback if JSON is malformed — return safe defaults
        analysis = {
            "issue": "Unknown Issue",
            "component": "Unknown",
            "location": "Unknown",
            "turn": None,
            "severity": "MEDIUM",
            "driver_state": "Slightly Elevated",
            "vocal_state": 45,
            "lap_delta": 0.5,
            "probable_cause": "Unable to parse AI response.",
            "evidence": [
                f"Driver radio: \"{transcript}\"",
                "AI analysis parsing failed",
                "Manual review required",
                "Check server logs for details",
            ],
            "investigation": [
                "Review raw transcript manually",
                "Check AI service logs",
                "Re-submit audio clip",
            ],
        }

    # Ensure all required fields exist with safe defaults
    analysis.setdefault("issue", "Unknown Issue")
    analysis.setdefault("component", "Unknown")
    analysis.setdefault("location", "Unknown")
    analysis.setdefault("turn", None)
    analysis.setdefault("severity", "MEDIUM")
    analysis.setdefault("driver_state", "Slightly Elevated")
    analysis.setdefault("vocal_state", 45)
    analysis.setdefault("lap_delta", 0.5)
    analysis.setdefault("probable_cause", "")
    analysis.setdefault("evidence", [])
    analysis.setdefault("investigation", [])

    # Clamp vocal_state to 0-100
    analysis["vocal_state"] = max(0, min(100, int(analysis["vocal_state"])))

    # Ensure lap_delta is a positive float
    try:
        analysis["lap_delta"] = abs(float(analysis["lap_delta"]))
    except (TypeError, ValueError):
        analysis["lap_delta"] = 0.5

    # Ensure turn is int or None
    if analysis["turn"] is not None:
        try:
            analysis["turn"] = int(analysis["turn"])
        except (TypeError, ValueError):
            analysis["turn"] = None

    analysis["processing_ms"] = processing_ms
    analysis["model_used"] = ANALYSIS_MODEL

    return analysis
