# Silent Co-Driver — Backend

FastAPI backend for the Silent Co-Driver AI race engineering intelligence platform.

## Stack

| Layer | Technology |
|---|---|
| Framework | FastAPI 0.115 |
| Server | Uvicorn |
| Database | MongoDB via Motor (async) |
| Config | Pydantic Settings + `.env` |
| AI (next phase) | Groq (Whisper + Llama 3) |
| Racing data (next phase) | OpenF1 REST API |

## Getting Started

### 1. Create and activate a virtual environment

```sh
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate
```

### 2. Install dependencies

```sh
pip install -r requirements.txt
```

### 3. Configure environment

```sh
cp .env.example .env
# Edit .env — at minimum set MONGODB_URI if not running locally
```

### 4. Start MongoDB

Local (requires [MongoDB Community](https://www.mongodb.com/try/download/community)):
```sh
mongod
```
Or use [MongoDB Atlas](https://www.mongodb.com/atlas) free tier and set `MONGODB_URI` in `.env`.

### 5. Run the development server

```sh
uvicorn app.main:app --reload --port 8000
```

The API is now available at:

| URL | Description |
|---|---|
| `http://localhost:8000/api/health` | Health check |
| `http://localhost:8000/docs` | Interactive Swagger UI |
| `http://localhost:8000/redoc` | ReDoc documentation |

## API Endpoints

### Implemented

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | API + MongoDB status |

### Placeholder (501 — next phase)

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/session` | Current race session |
| `GET` | `/api/events` | List radio events |
| `GET` | `/api/events/{id}` | Single event detail |
| `GET` | `/api/telemetry/laps` | Lap-by-lap data |
| `GET` | `/api/telemetry/sectors` | Sector comparison |
| `GET` | `/api/pipeline/stages` | Pipeline stage definitions |
| `POST` | `/api/analysis/run` | Submit audio for analysis |
| `GET` | `/api/analysis/status/{job_id}` | Poll analysis job |

## Project Structure

```
backend/
├── app/
│   ├── main.py          # App factory, CORS, routers, error handlers
│   ├── config.py        # Pydantic Settings (env vars)
│   ├── database.py      # Motor client, get_db(), ping_db()
│   ├── models/
│   │   ├── common.py    # CamelModel base (camelCase ↔ snake_case)
│   │   └── health.py    # HealthResponse model
│   ├── routers/
│   │   ├── health.py    # GET /api/health
│   │   ├── session.py   # GET /api/session (placeholder)
│   │   ├── events.py    # GET /api/events (placeholder)
│   │   ├── telemetry.py # GET /api/telemetry/* (placeholder)
│   │   └── analysis.py  # POST /api/analysis/* (placeholder)
│   └── services/        # AI, OpenF1, vocal analysis (next phase)
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Environment Variables

See [`.env.example`](.env.example) for all available variables with descriptions.
