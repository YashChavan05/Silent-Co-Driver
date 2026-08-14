# Silent Co-Driver — AI Race Engineering Intelligence

A polished, fully functional F1/motorsport race-engineering dashboard built with React, TanStack Start, and TanStack Router. It runs entirely on the frontend using realistic demo data — no backend, API keys, or external services required.

## Features

- **Overview** — Race command center with lap/sector times, driver-state gauge, critical event hero, radio timeline, and circuit mini-map
- **Live Analysis** — Simulated AI pipeline animating through audio ingestion → speech recognition → vocal state → semantic analysis → event detection
- **Radio Intelligence** — Professional radio timeline with transcripts, waveform visuals, severity badges, and driver-state indicators
- **Critical Events** — Filterable event table (Critical / High / Medium / Low) with drill-down to full event detail
- **Event Detail** — Premium race-engineering analysis page with AI evidence chain, probable cause, performance impact, and investigation steps
- **Track Intelligence** — SVG circuit map with corner numbers, sectors, driver position, and clickable event markers
- **Performance** — Telemetry-style charts: lap delta, sector comparison, driver-state trend, baseline comparison, critical-event markers
- **Driver Intelligence** — Vocal state vs. baseline comparison with trend charts
- **Settings** — Light / Dark / System theme switching, demo mode controls, and connection status

## Tech Stack

- [React 19](https://react.dev/)
- [TanStack Start](https://tanstack.com/start) + [TanStack Router](https://tanstack.com/router)
- [TanStack Query](https://tanstack.com/query)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Radix UI](https://www.radix-ui.com/) primitives via [shadcn/ui](https://ui.shadcn.com/)
- [Recharts](https://recharts.org/) for telemetry charts
- [Lucide React](https://lucide.dev/) icons

## Getting Started

You need [Node.js](https://nodejs.org/) (v20+) and [Bun](https://bun.sh/) (recommended) or npm.

```sh
git clone <your-repository-url>
cd Silent-Co-Driver

# Install dependencies
bun install
# or: npm install

# Start the development server
bun run dev
# or: npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `bun run dev`     | Start development server with HMR |
| `bun run build`   | Production build                  |
| `bun run preview` | Preview the production build      |
| `bun run lint`    | Run ESLint                        |
| `bun run format`  | Format code with Prettier         |

## Project Structure

```
src/
├── components/
│   ├── app/          # Application-specific components
│   └── ui/           # shadcn/ui base components
├── hooks/            # Custom React hooks
├── lib/
│   ├── demo-data.ts  # Centralised demo dataset
│   ├── theme.tsx     # Theme context and provider
│   └── utils.ts      # Utility helpers
├── routes/           # File-based routes (TanStack Router)
├── router.tsx        # Router factory
├── server.ts         # SSR server entry
└── start.ts          # TanStack Start middleware
```

## Demo Session

All screens share a single centrally-managed demo dataset:

| Field       | Value                    |
| ----------- | ------------------------ |
| Race        | RACE 01 — Monaco Circuit |
| Driver      | #27 A. Driver            |
| Lap         | 17 / 57                  |
| Position    | P3                       |
| Tyre        | Medium                   |
| Temperature | 26 °C                    |

## License

MIT
