# Bangalore Digital Twin — City Intelligence Platform

A single-page, production-quality **frontend showcase** of what a futuristic city digital twin could look like — built around a full-screen 3D map of Bangalore, a floating AI command center, layer controls, live-feeling analytics, and a time-of-day simulator.

> **This is a frontend-only demo.** There is no backend, no authentication, and no real IoT data. All metrics, traffic, pollution, and chat responses are simulated locally so the app runs entirely offline (aside from public map tiles).

## Tech stack

- **React 18 + TypeScript + Vite**
- **Tailwind CSS** — dark, glassmorphic design system
- **MapLibre GL JS** (via `react-map-gl/maplibre`) — full-screen 3D map, no API key required (uses [OpenFreeMap](https://openfreemap.org)'s free `liberty` style, which includes 3D building extrusions)
- **deck.gl** — heatmaps (pollution, population, flood risk), metro lines, POI scatterplots, traffic segments, all composited into the MapLibre canvas
- **Framer Motion** — panel transitions, hover states, boot sequence, pulse indicators
- **Zustand** — global state (layers, camera, timeline, chat, panel open/close)
- **Recharts** — KPI sparklines, 24h power-load area chart, AQI-by-district bar chart
- **Lucide** — icon set

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (defaults to `http://localhost:5173`). No `.env` file or API keys are needed — the map style, all POIs, and all metrics are either free public resources or generated in-browser.

To build a production bundle:

```bash
npm run build
npm run preview
```

## What's in the demo

- **Full-screen 3D map** centered on Bangalore — tilt, rotate, zoom, and fly-to animations all work out of the box via MapLibre's native camera controls plus programmatic `flyTo` calls triggered from search, the AI chat, and the floating action buttons.
- **15 toggleable layers** in the left sidebar: buildings, roads, metro, traffic, weather, green cover, construction, hospitals, schools, water bodies, pollution heatmap, population density, energy usage, flood risk, and AI insights.
- **AI Command Center** (bottom-right) with 8 insight cards (traffic, flood, air quality, construction, energy, water, emergency, weather) and a simulated chat — try the sample prompts or type your own; keywords like "traffic", "metro", "flood", or a district name will move the camera and toggle relevant layers.
- **Analytics panel** (right) with 9 animated, count-up KPI cards plus a power-grid area chart and an AQI-by-district bar chart.
- **Timeline slider** (bottom-center) to scrub through Morning → Afternoon → Evening → Night, which currently re-simulates traffic congestion levels (this is a visual/data hook other layers can plug into).
- **Search bar** (top) that flies to any district or landmark.
- **Emergency alerts strip** and **district info card** for quick incident/district drill-downs.

## Project structure

```
src/
  components/
    Map/               MapLibre + deck.gl map surface
    Sidebar/            Layer toggles + district info card
    TopBar/              Search + coordinate HUD readout
    AICommandCenter/     AI insight cards + simulated chat
    Analytics/           KPI grid + charts
    Timeline/            Time-of-day slider
    FAB/                 Floating action buttons (3D toggle, recenter, fly-to)
    common/              Shared GlassCard, KPICard, BootScreen, EmergencyStrip
  data/mockData.ts       All simulated data generators (districts, POIs, metro lines, traffic, AI cards, KPIs)
  store/useStore.ts       Zustand store — single source of truth for UI + camera state
  types/index.ts          Shared TypeScript types
  utils/icons.ts          lucide-react icon name → component resolver
```

## Notes on the data

Coordinates for districts, metro lines, hospitals, schools, and landmarks are approximate and meant to be illustrative of Bangalore's geography, not survey-accurate. All KPI values, traffic speeds, and AI insight text are generated client-side and refresh with light animation — swap `src/data/mockData.ts` for a real API integration when you're ready to move past the showcase stage.
