# Silent Co-Driver — Backend

FastAPI backend for the Silent Co-Driver AI race engineering platform.

## Tech Stack

| | |
|---|---|
| Framework | FastAPI 0.115 + Uvicorn |
| Database | MongoDB Atlas via Motor (async) |
| Config | Pydantic Settings + `.env` |
| AI — Transcription | Groq Whisper large-v3 |
| AI — Analysis | Groq Llama 3.3 70B Versatile |
| Audio Storage | Cloudinary CDN |
| HTTP client | httpx (for future OpenF1 integration) |

## Getting Started

```sh
cd backend

# Create virtual environment
python -m venv .venv
.venv\Scripts\activate        # Windows
source .venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — set MONGODB_URI, GROQ_API_KEY, CLOUDINARY_* credentials

# Seed demo data into MongoDB Atlas
python -m scripts.seed_db

# Start development server
uvicorn app.main:app --reload --port 8000
```

API available at `http://localhost:8000`  
Swagger UI at `http://localhost:8000/docs`

## Environment Variables

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `MONGODB_DB` | Database name (default: `silent_co_driver`) |
| `GROQ_API_KEY` | Groq API key (Whisper + Llama 3) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `CORS_ORIGINS` | Allowed frontend origins (default: `http://localhost:3000`) |

## API Endpoints

### Health
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | API + MongoDB status |

### Session
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/session` | Current active race session |

### Events
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/events` | List radio events (optional `?severity=` filter) |
| `GET` | `/api/events/critical` | Top critical event for active session |
| `GET` | `/api/events/{id}` | Single event detail |

### Telemetry
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/telemetry/laps` | Lap-by-lap data |
| `GET` | `/api/telemetry/sectors` | Sector comparison |

### Analysis
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/pipeline/stages` | Pipeline stage definitions |
| `GET` | `/api/analysis/{event_id}` | Analysis result for an event |

### Upload (AI Pipeline)
| Method | Path | Description |
|---|---|---|
| `POST` | `/api/upload` | Upload audio → Whisper → Llama 3 → Cloudinary → MongoDB |

## AI Pipeline (`POST /api/upload`)

```
Audio file (mp3/wav/m4a, up to 100MB)
    ↓
Groq Whisper large-v3
    → transcript, duration

    ↓
Groq Llama 3.3 70B
    → issue, component, location, turn, severity
    → driver_state, vocal_state, lap_delta
    → probable_cause, evidence[4], investigation[3]

    ↓
Cloudinary upload
    → permanent HTTPS audio URL (stored in MongoDB)

    ↓
MongoDB Atlas
    → radio_events collection (with audio_url)
    → analysis_results collection
    → critical_events collection (if CRITICAL or HIGH)

    ↓
JSON response → frontend renders event immediately
```

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app, CORS, routers
│   ├── config.py            # Pydantic Settings
│   ├── database.py          # Motor client + Atlas TLS config
│   ├── models/              # Pydantic document + response models
│   ├── repositories/        # MongoDB CRUD (one file per collection)
│   ├── routers/             # FastAPI route handlers
│   └── services/
│       ├── groq_service.py          # Whisper + Llama 3
│       ├── cloudinary_service.py    # Audio CDN upload
│       ├── analysis_pipeline.py     # Full pipeline orchestration
│       └── seed.py                  # Demo data seeder
├── scripts/
│   └── seed_db.py           # Run with: python -m scripts.seed_db
├── tests/
│   └── test_models.py       # Pydantic model unit tests
├── .env.example
├── .gitignore
└── requirements.txt
```

## Running Tests

```sh
python -m pytest tests/ -v
```
