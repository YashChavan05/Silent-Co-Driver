# Silent Co-Driver — Frontend

React 19 dashboard for the Silent Co-Driver AI race engineering platform.

## Tech Stack

| | |
|---|---|
| Framework | React 19 + TanStack Start (SSR) |
| Routing | TanStack Router (file-based) |
| Data fetching | TanStack Query |
| Charts | Recharts |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Icons | Lucide React |
| Runtime | Bun |

## Getting Started

```sh
bun install
bun run dev       # http://localhost:3000
bun run build     # production build
bun run lint      # ESLint
bun run format    # Prettier
```

## Pages

| Route | Description |
|---|---|
| `/overview` | Race command center — session metrics, critical event, lap chart, event timeline |
| `/live` | Upload audio → real AI pipeline (demo mode: animated simulation) |
| `/radio` | Radio timeline with real waveform playback |
| `/events` | Filterable events table |
| `/events/:id` | Full event detail — transcript, AI analysis, driver state, investigation |
| `/performance` | Lap delta chart, sector comparison, driver state trend |
| `/track` | SVG circuit map with event markers |
| `/driver` | Driver vocal state vs baseline charts |
| `/settings` | Theme, demo mode, backend status |

## Modes

**Demo mode ON** (default) — all pages use the built-in Monaco demo session from `src/lib/demo-data.ts`. No backend required.

**Demo mode OFF** — all pages fetch real data from the backend API at `http://localhost:8000/api`. Toggle in Settings.

## Audio Playback

- Events with a real uploaded audio clip show a **● live** badge and play the actual recording via Cloudinary CDN URL
- Demo events use simulated waveform animation (no real audio)

## Backend API

The frontend expects the backend at `http://localhost:8000`. All fetch functions are in `src/lib/api.ts`. React Query hooks are in `src/lib/api-hooks.ts`.

Key endpoints used:

```
GET  /api/session          → top bar session data
GET  /api/events           → radio event list
GET  /api/events/:id       → single event detail
GET  /api/events/critical  → top critical event
GET  /api/telemetry/laps   → lap chart data
GET  /api/telemetry/sectors → sector comparison
POST /api/upload           → audio upload + AI analysis
GET  /api/health           → backend + Atlas status
```
