# Bangalore Digital Twin — City Intelligence Platform

A single-page, production-quality **frontend showcase** of what a futuristic city digital twin could look like — a full-screen 3D map of Bangalore, a Palantir-style AI Command Center that reasons over live simulation state, and a mission-control HUD tying it all together.

> **This is a frontend-only demo.** There is no backend, no authentication, and no real IoT data. The entire city state is produced by a deterministic, in-browser simulation engine, so the app runs fully offline aside from public map tiles — and deploys to Vercel with zero configuration and no API keys.

## What changed in this upgrade

This upgrade replaced the original ad-hoc mock-data architecture with a proper simulation core, without touching working UI, routing, or Vercel compatibility:

- **`src/sim/engine.ts`** — a pure, deterministic function `computeSimSnapshot(minutes)` that derives the *entire* city state (weather, per-district traffic/AQI/power/flood risk/hospital load/population, emergencies, construction) from a single minute-of-day input. Same input always produces the same output, so scrubbing the timeline is instant and fully reproducible — no incremental/random-walk state to drift or desync.
- **Interdependency, not independence.** Rainfall drives flood risk *and* dampens AQI *and* slows traffic. Traffic congestion drives AQI *and* hospital trauma load. Temperature drives power demand. Time-of-day drives commute-driven population shifts between residential and commercial districts. Emergencies are deterministically scheduled but only *fire* when live conditions cross a threshold (e.g. the Silk Board accident only appears if congestion is actually high at that simulated moment).
- **One source of truth.** `src/store/useSimulationStore.ts` holds the current `simMinutes` and the derived `snapshot`; `src/sim/selectors.ts` turns that snapshot into KPI cards, heatmap point clouds, traffic segments, and AI Command Center cards. The map, the analytics panel, the timeline, and the AI chat all read the *same* snapshot object — they cannot disagree with each other.
- **Planner/executor AI Command Center.** `src/sim/planner.ts` replaces keyword-matched canned replies with a lightweight intent parser (topics + district/POI resolution) followed by an execution stage that queries the live snapshot for the actual numbers, cross-references related metrics (e.g. "is rain contributing to this congestion?"), and only then synthesizes the response text. The chat UI now streams the reasoning trace ("Parsed intent →", "Queried live congestion →", "Cross-referenced weather →", "Synthesized response") before the answer appears.
- **Performance.** `MapView`, `AnalyticsPanel`, and `AIPanel` are code-split with `React.lazy` + `Suspense` (the three heaviest surfaces, since they pull in MapLibre/deck.gl and Recharts). Presentational components (`KPICard`, `GlassCard`, `LayersSidebar`, `FloatingActions`, `EmergencyStrip`, `DistrictInfoCard`, `TimelineSlider`) are wrapped in `React.memo`. Vite's `manualChunks` splits MapLibre, deck.gl, Recharts, and Framer Motion into separate vendor chunks for better caching.
- **HUD polish.** Timeline is now a continuous, scrubbable 24-hour clock with play/pause and a speed control, synced to the same engine. The AI panel shows a live "REASONING LIVE" status and a monospace plan trace. Emergency strip animates incidents in/out as they enter/leave the simulation window. District info card now shows four live metrics instead of two static ones.

## Tech stack

- **React 18 + TypeScript + Vite**
- **Tailwind CSS** — dark, glassmorphic design system
- **MapLibre GL JS** (via `react-map-gl/maplibre`) — full-screen 3D map, no API key required (uses [OpenFreeMap](https://openfreemap.org)'s free `liberty` style, which includes 3D building extrusions)
- **deck.gl** — heatmaps (pollution, population, flood risk), metro lines, POI scatterplots, traffic segments, live emergency markers
- **Framer Motion** — panel transitions, hover states, boot sequence, pulse indicators, reasoning-trace reveal animation
- **Zustand** — `useStore` (UI state: panels, layers, camera, chat, selection) + `useSimulationStore` (simulation clock + derived snapshot)
- **Recharts** — KPI sparklines, 24h power-load area chart, AQI-by-district bar chart
- **Lucide** — icon set

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (defaults to `http://localhost:5173`). No `.env` file or API keys are needed.

To build a production bundle:

```bash
npm run build
npm run preview
```

`npm run build` runs `tsc -b && vite build` and currently completes with **zero TypeScript errors and zero build warnings**.

## Deploying to Vercel

This repo includes a `vercel.json` (framework: `vite`, build command `npm run build`, output `dist`, SPA rewrite to `index.html`). Push to a Git repo and import it in Vercel, or run `vercel --prod` from this directory — no environment variables required.

## Project structure

```
src/
  sim/
    types.ts        Simulation domain types (DistrictProfile, SimSnapshot, EmergencyEvent, …)
    rng.ts           Deterministic seeded hash/noise utilities — no Math.random() anywhere
    engine.ts         computeSimSnapshot(minutes) — the single source of simulated truth
    selectors.ts      Derives KPIs, heatmaps, traffic segments, AI cards from a snapshot
    planner.ts        Planner/executor for the AI Command Center chat
  store/
    useStore.ts             UI state: panels, layers, camera, chat, selection
    useSimulationStore.ts    Simulation clock + derived snapshot (the "single source of truth")
  hooks/
    useSimulationClock.ts   Advances simMinutes in real time via requestAnimationFrame
  components/
    Map/               MapLibre + deck.gl map surface (lazy-loaded)
    Sidebar/            Layer toggles + live district info card
    TopBar/              Search + coordinate HUD readout
    AICommandCenter/     Planner/executor chat + live insight cards (lazy-loaded)
    Analytics/           KPI grid + charts, all sourced from the simulation snapshot (lazy-loaded)
    Timeline/            Scrubbable 24h simulation clock with play/pause
    FAB/                 Floating action buttons (3D toggle, recenter, fly-to)
    common/              GlassCard, KPICard, BootScreen, EmergencyStrip — all memoized
  data/mockData.ts        Static geography only (district profiles, POIs, metro lines, layer config)
  types/index.ts           Shared UI-facing TypeScript types
  utils/icons.ts           lucide-react icon name → component resolver
```

## Notes on the simulation

Coordinates and district profiles are approximate and illustrative of Bangalore's geography, not survey-accurate. Every metric you see — traffic speed, AQI, flood risk, power load, hospital occupancy, emergency alerts — is a deterministic function of simulated time and cross-references at least one other simulated domain (see `src/sim/engine.ts` for the exact formulas). Swap the engine for a real data pipeline when you're ready to move past the showcase stage; the selectors and planner are written against the `SimSnapshot` type, so a real backend just needs to produce the same shape.
