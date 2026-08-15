# Silent Co-Driver — AI Race Engineering Intelligence

An F1/motorsport race-engineering AI platform that listens to driver radio, transcribes it in real time, analyses vocal stress and extracts structured engineering intelligence.

```
Upload driver radio audio
    ↓ Groq Whisper   — speech-to-text transcription
    ↓ Groq Llama 3   — issue, severity, vocal state, evidence, investigation
    ↓ Cloudinary     — permanent audio CDN storage
    ↓ MongoDB Atlas  — event saved with full analysis
    ↓ React frontend — displayed across all dashboard pages
```

## Project Structure

```
Silent-Co-Driver/
├── frontend/   ← React 19 + TanStack Start dashboard
└── backend/    ← FastAPI + MongoDB Atlas + Groq AI
```

## Quick Start

**Backend**
```sh
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
cp .env.example .env          # fill in credentials
uvicorn app.main:app --reload --port 8000
```

**Frontend**
```sh
cd frontend
bun install
bun run dev
```

Open `http://localhost:3000`

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TanStack Router, TanStack Query, Recharts, Tailwind CSS v4 |
| Backend | FastAPI, Uvicorn, Pydantic v2 |
| Database | MongoDB Atlas via Motor (async) |
| AI — Transcription | Groq Whisper large-v3 |
| AI — Analysis | Groq Llama 3.3 70B |
| Audio Storage | Cloudinary CDN |

## Features

- Upload any driver radio audio clip (mp3, wav, m4a)
- Real-time transcription with Groq Whisper
- AI engineering analysis — issue, component, location, severity, vocal state
- Permanent audio playback via Cloudinary
- Full dashboard: Overview, Radio Intelligence, Critical Events, Track Map, Performance, Driver Intelligence
- Light / Dark / System theme
- Demo mode (built-in Monaco session) + Live mode (real uploaded audio)

See [`frontend/README.md`](./frontend/README.md) and [`backend/README.md`](./backend/README.md) for detailed docs.
