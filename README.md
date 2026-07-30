# 🔷 SPEN — Global Intelligence Dashboard

*"Securing Tomorrow's World, Today"*

A production-grade geospatial intelligence console: a 2D/3D CesiumJS globe with
**26 intelligence layers** (19 curated static, 7 live/animated), a **real-time
multi-source news feed**, and a **context-aware AI assistant** powered by a local
Ollama model — all wrapped in a **glassmorphism / cyber** UI with 3D hover
effects.

![Stack](https://img.shields.io/badge/stack-React%2018%20%C2%B7%20TypeScript%20%C2%B7%20Vite%20%C2%B7%20CesiumJS%20%C2%B7%20Zustand%20%C2%B7%20Tailwind%20%C2%B7%20Ollama%20%C2%B7%20Express-00d4ff)

## Screenshots

| Dashboard overview | AI Assistant |
|---|---|
| ![Dashboard overview](screenshots/dashboard-overview.png) | ![AI Assistant](screenshots/ai-assistant.png) |

| 2D map mode | Click-to-inspect |
|---|---|
| ![2D map view](screenshots/2d-map-view.png) | ![Feature inspect card](screenshots/feature-inspect.png) |

## Features

- **CesiumJS globe** — free dark CARTO basemap (no key required), 2D/3D morph,
  zoom/reset controls, north indicator, entity clustering, hover tooltips
- **26 layers** across 5 categories — Geopolitical & Security, Economic &
  Infrastructure, Maritime & Aviation, Crisis & Events, Technology & Cyber
- **Live layers** — aviation + military flights (OpenSky with simulated
  fallback), ships along real sea lanes, satellites propagated from live
  CelesTrak TLEs, plus simulated cyber threats, internet disruptions, GPS jamming
- **🤖 AI Assistant (Ollama)** — floating glass chat that reads live map context
  (active layers, camera position, flight/ship/satellite counts, current
  headlines), streams responses in real time, and can **toggle map layers** via
  clickable action buttons
- **📰 Real-time news** — multi-source aggregation (NewsAPI + GNews + RSS from
  BBC/Al Jazeera/CNN/Guardian/Reuters) with dedup, 8-category auto-classification, 60s
  auto-refresh, and a new-article counter
- **🛰 Click to inspect** — clicking any map feature opens a detail card with its
  status, severity, layer, coordinates and timestamps, plus one-click deep links
  into **Google Maps satellite view**, a dropped pin, or Street View
- **🔍 Location search** (`Ctrl/⌘+K`) — flies the camera to any place on Earth.
  Searches three sources at once: typed coordinates (decimal or DMS, resolved
  offline), the 26 layers' own intel features (e.g. "Hormuz", "NORAD"), and
  worldwide place names via OpenStreetMap geocoding
- **✨ Dual glass themes** — **Obsidian** (black + iridescent 3D glass) and
  **Ivory** (warm paper + acid green), switchable from the top bar and
  remembered across sessions. The globe basemap, star field and every panel
  re-skin together; all colour flows from CSS tokens in `styles/theme.css`
- Keyboard shortcuts, responsive layout, ARIA labels, reduced-motion support

## Quick Start

Prereqs: Node.js 20+. Optional: [Ollama](https://ollama.com) for the AI assistant.

### Windows — one click

Double-click **`run.bat`**. It installs dependencies on first run, starts the
API server (port 5000) and the client (port 5173) in their own windows, and
opens the app in your browser. Close the two windows to stop.

### Manual (any OS)

```bash
# 1. Server (port 5000)
cd server && npm install && npm run dev

# 2. Client (port 5173) — separate terminal
cd client && npm install && npm run dev

# 3. (Optional) AI assistant
ollama pull llama3.2
ollama serve

# 4. Open http://localhost:5173
```

The app is fully functional with **zero API keys** — it falls back to RSS news
(no key), simulated flights, and live/embedded TLEs. The AI assistant needs a
local Ollama instance; without it, the chat shows a clear setup message.

### Environment variables

Copy `.env.example` to `server/.env` (server) and optionally `client/.env` (Vite):

| Variable | Scope | Required | Purpose |
|----------|-------|----------|---------|
| `PORT` | server | no (5000) | Express port |
| `NEWS_API_KEY` | server | no | NewsAPI ([newsapi.org](https://newsapi.org)) — primary source |
| `GNEWS_API_KEY` | server | no | GNews ([gnews.io](https://gnews.io)) — backup source |
| `RSS_FEEDS` | server | no | Comma-separated RSS URLs (defaults: BBC/Al Jazeera/CNN/Guardian/Reuters) |
| `OPENSKY_API_URL` | server | no | OpenSky flights endpoint |
| `CORS_ORIGINS` | server | no | Allowed browser origins |
| `RATE_LIMIT_PER_MINUTE` | server | no (120) | Per-IP API rate limit |
| `VITE_OLLAMA_URL` | client | no | Ollama base URL (default `http://localhost:11434`) |
| `VITE_OLLAMA_MODEL` | client | no | Ollama model (default `llama3.2`) |
| `VITE_API_BASE` | client | no | API base (empty = Vite dev proxy) |
| `VITE_CESIUM_ION_TOKEN` | client | no | Optional premium Cesium imagery |

### Docker

```bash
docker compose up
```

## AI Assistant Setup

The chatbot talks to a **local Ollama** instance directly from the browser
(Ollama permits localhost origins by default):

```bash
# Install Ollama from https://ollama.com, then:
ollama pull llama3.2      # or: ollama pull mistral
ollama serve              # usually already running as a service
```

Set a different model with `VITE_OLLAMA_MODEL` in `client/.env`. Example prompts:

- *"What's active near Ukraine?"* — reads current layers + headlines
- *"Show all GPS jamming areas"* — replies **and** offers a one-click layer toggle
- *"Situation in the South China Sea?"* — intelligence-style summary

If Ollama is unreachable or the model isn't pulled, the assistant returns an
actionable message (e.g. `ollama pull llama3.2`) instead of failing silently.

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/health` | Liveness probe |
| `GET /api/news?category=all&limit=20` | Aggregated headlines; 8 categories (`global\|conflicts\|politics\|economy\|climate\|technology\|security\|cyber`) |
| `GET /api/layers/static` | Index of the 19 static layers (GeoJSON ships in the client bundle) |
| `GET /api/layers/live/flights` | `{ flights: [{id, callsign, lon, lat, altitude, heading, speed, military}], source }` |
| `GET /api/layers/live/ships` | `{ positions: [{mmsi, name, lon, lat, speed, heading, shipType}] }` |
| `GET /api/layers/live/satellites` | `{ satellites: [{id, name, lon, lat, alt, heading, speed, purpose}] }` |
| `GET /api/geocode?q=tokyo` | `{ results: [{id, name, detail, lat, lon, kind}] }` — OpenStreetMap Nominatim proxy (cached 10 min, throttled to 1 req/s with an identifying User-Agent per their usage policy) |

News is aggregated from all configured sources in parallel, deduplicated by
title, and cached ~55s to respect upstream limits. A 24h emergency cache and a
simulated feed guarantee the endpoint never returns empty.

## Theme Customization

Both palettes live in [`client/src/styles/theme.css`](client/src/styles/theme.css)
as CSS variables under `:root[data-theme='dark']` and `:root[data-theme='light']`.
Colour channels are stored space-separated (`--c-accent: 0 212 255`) so Tailwind's
alpha modifiers (`bg-accent/20`) keep working — see
[`tailwind.config.js`](client/tailwind.config.js), where every token maps to a
variable. **Add a third theme by copying one `[data-theme]` block**; no component
changes are needed.

Surface and effect classes live in
[`client/src/styles/glass.css`](client/src/styles/glass.css). Key hooks:

- `.glass-card` — glassmorphism surface with an inset top highlight for depth
- `.glass-solid` — opaque variant for dense content over the globe
- `.cyber-card` + the `useTilt` hook — 3D mouse-tracking tilt
- `.glow-border` (add `.glow-active` to force-on) — rotating gradient **ring**
  (masked so it never washes over the panel body)
- `.holo-badge` — holographic shimmer for status chips
- `--glass-blur` (22px dark / 20px light) — lower it for weaker GPUs

## Layer Configuration Guide

Layers are declared in [`client/src/data/layerConfig.ts`](client/src/data/layerConfig.ts):

```ts
{
  id: 'militaryBases',        // stable LayerId (also the DataSource name)
  name: 'Military Bases',
  icon: '🏛',
  category: 'geopolitical',   // one of the 5 category ids
  color: '#2ED573',           // entity + legend color
  geometry: 'point',          // point | line | polygon | arrow
  description: '…',           // hover tooltip in the panel
  liveIntervalMs: 15_000,     // present only on live layers
  defaultVisible: true,
}
```

Static GeoJSON lives in `client/src/data/static/*`; live layers are driven by
`useLiveData.ts` (API-backed) or `mockGenerators.ts` (simulated).

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Click a feature | Open its detail card (Google Maps links) |
| `Esc` | Close the detail card / search results |
| `Ctrl/⌘ + K` | Focus location search |
| `↑ ↓ ↵` | Navigate search results / fly to location |
| `L` | Toggle layer panel |
| `N` | Toggle news sidebar |
| `1–9` | Toggle the first nine layers |

## Project Structure

```
spen/
├── client/          React 18 + TypeScript + Vite + CesiumJS + Zustand
│   └── src/
│       ├── components/   MapView, LayerControls, NewsSidebar, AIAssistant, UI
│       ├── hooks/        useMapLayers, useLiveData, useNews, useAssistant, useTilt
│       ├── data/         layerConfig, staticLayers, mockGenerators
│       ├── services/     cesiumService, layerService, dataService, ollamaService
│       ├── styles/       glass.css (theme)
│       └── store/        mapStore, newsStore (Zustand)
└── server/          Express 4: news aggregation, layers, live data
    ├── routes/           news.js, layers.js, live.js
    └── middleware/       cors.js, rateLimiter.js
```

## Design Notes & Deviations

- **Cesium is used directly** (no Resium): the entity-heavy render pipeline is
  managed by `layerService.ts`; a React wrapper adds no value and one fewer
  dependency reduces version-compat risk.
- **Animations are CSS-driven** (Tailwind keyframes + `glass.css`), not
  `framer-motion` — GPU-accelerated transforms hit 60fps without a heavy runtime
  dependency. `react-markdown` **is** used, to render the assistant's replies.
- **The AI assistant calls Ollama from the browser**, not through the Express
  server — Ollama allows localhost origins, so no proxy hop is needed and the
  server stays stateless.
- **Static GeoJSON ships in the client bundle** for instant render; the
  `/api/layers/static` endpoint remains as a discovery index.
- Cesium entities are **not** kept in Zustand (non-serializable); the store
  tracks visibility, counts and UI state only.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Chat says "Can't reach Ollama" | Run `ollama serve`; confirm `http://localhost:11434` is reachable |
| Chat says "Model not found" | `ollama pull llama3.2` (or set `VITE_OLLAMA_MODEL`) |
| Blank globe / tile errors | Check access to `basemaps.cartocdn.com`; proxies may block tiles |
| News shows "service unreachable" | Start the server (`cd server && npm run dev`) on port 5000 |
| News all from one source | Others need keys (`NEWS_API_KEY`, `GNEWS_API_KEY`); RSS works keyless |
| Search finds layers but no places | Geocoding needs the API server + internet; coordinates and layer search still work offline |
| OpenSky always simulated | Anonymous OpenSky is heavily rate-limited — expected; the sim is a drop-in |
| Port 5000 in use | Set `PORT` in `server/.env` and `VITE_API_BASE` in `client/.env` |
| Slow on laptops | Disable point-dense layers; lower `--glass-blur` in `glass.css` |

## Author

Original source created by [MuraliKannan172](https://github.com/MuraliKannan172),
adjusted to fit the SPEN portfolio project by [Emrah Özbay](https://github.com/ozbayemrah)
with additional features.

## License

MIT — see [LICENSE](LICENSE).
