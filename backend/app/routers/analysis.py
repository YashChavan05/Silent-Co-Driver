"""
GET  /api/pipeline/stages       — pipeline stage definitions
GET  /api/analysis/{event_id}   — analysis result for a specific event
POST /api/analysis/run          — placeholder (AI phase)
GET  /api/analysis/status/{id}  — placeholder (AI phase)
"""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.models.analysis import AnalysisResultOut
from app.repositories import analysis_repo

router = APIRouter(tags=["analysis"])

# Pipeline stage definitions — static, mirrors demo-data.ts pipelineStages
PIPELINE_STAGES = [
    {"key": "ingest",    "label": "Audio Ingestion",    "detail": "Team radio stream buffered"},
    {"key": "asr",       "label": "Speech Recognition", "detail": "Transcribing driver channel"},
    {"key": "vocal",     "label": "Vocal State Analysis","detail": "Arousal / stress estimation"},
    {"key": "semantic",  "label": "Semantic Analysis",  "detail": "Issue + component extraction"},
    {"key": "baseline",  "label": "Driver Baseline",    "detail": "Comparing to personal baseline"},
    {"key": "lap",       "label": "Lap Alignment",      "detail": "Aligning radio to lap + corner"},
    {"key": "fusion",    "label": "Multimodal Fusion",  "detail": "Correlating state and performance"},
]


@router.get(
    "/pipeline/stages",
    summary="Pipeline stage definitions",
)
async def pipeline_stages() -> list[dict]:
    return PIPELINE_STAGES


@router.get(
    "/analysis/{event_id}",
    response_model=AnalysisResultOut,
    summary="Analysis result for a radio event",
)
async def get_analysis(
    event_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),  # type: ignore[type-arg]
) -> AnalysisResultOut:
    doc = await analysis_repo.get_analysis_by_event(db, event_id)
    if not doc:
        raise HTTPException(status_code=404, detail=f"No analysis found for event '{event_id}'.")
    return AnalysisResultOut(
        analysis_id=doc["analysis_id"],
        event_id=doc["event_id"],
        session_id=doc["session_id"],
        status=doc["status"],
        evidence=doc.get("evidence", []),
        probable_cause=doc.get("probable_cause", ""),
        performance_impact=doc.get("performance_impact", 0.0),
        recommended_investigation=doc.get("recommended_investigation", []),
        model_used=doc.get("model_used", ""),
        processing_ms=doc.get("processing_ms", 0),
    )


@router.post("/analysis/run", summary="Submit audio for analysis (AI phase)")
async def run_analysis() -> JSONResponse:
    return JSONResponse(
        status_code=501,
        content={"detail": "AI analysis not implemented yet — coming in the next phase."},
    )


@router.get("/analysis/status/{job_id}", summary="Poll analysis job status (AI phase)")
async def analysis_status(job_id: str) -> JSONResponse:
    return JSONResponse(
        status_code=501,
        content={"detail": "AI analysis not implemented yet — coming in the next phase."},
    )
