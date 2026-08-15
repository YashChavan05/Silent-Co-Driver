"""
Silent Co-Driver — FastAPI application entry point.

Start with:
    uvicorn app.main:app --reload --port 8000
"""

from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.database import close_db
from app.routers import health, session, events, telemetry, analysis, upload

settings = get_settings()


# ── Lifespan (startup / shutdown) ────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    # Startup
    print(f"[startup] {settings.app_name} v{settings.app_version}")
    print(f"[startup] MongoDB → {settings.mongodb_uri} / {settings.mongodb_db}")
    print(f"[startup] CORS origins: {settings.cors_origins_list}")
    yield
    # Shutdown
    await close_db()
    print("[shutdown] MongoDB connection closed.")


# ── Application ──────────────────────────────────────────────────────────────

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "Backend API for Silent Co-Driver — AI Race Engineering Intelligence. "
        "Provides session data, radio events, telemetry and AI analysis results."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)


# ── CORS ─────────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Global error handlers ─────────────────────────────────────────────────────

@app.exception_handler(404)
async def not_found_handler(request: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=404,
        content={"detail": f"Route {request.url.path} not found."},
    )


@app.exception_handler(405)
async def method_not_allowed_handler(request: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=405,
        content={"detail": f"Method {request.method} not allowed on {request.url.path}."},
    )


@app.exception_handler(500)
async def internal_error_handler(request: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected error occurred. Check server logs."},
    )


# ── Routers ───────────────────────────────────────────────────────────────────

API_PREFIX = "/api"

app.include_router(health.router,    prefix=API_PREFIX)
app.include_router(session.router,   prefix=API_PREFIX)
app.include_router(events.router,    prefix=API_PREFIX)
app.include_router(telemetry.router, prefix=API_PREFIX)
app.include_router(analysis.router,  prefix=API_PREFIX)
app.include_router(upload.router,    prefix=API_PREFIX)


# ── Root redirect ─────────────────────────────────────────────────────────────

@app.get("/", include_in_schema=False)
async def root() -> JSONResponse:
    return JSONResponse({
        "app": settings.app_name,
        "version": settings.app_version,
        "docs": "/docs",
        "health": "/api/health",
    })
