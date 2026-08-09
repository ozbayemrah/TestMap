# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Quick Start

```bash
# Server (Express, port 5000) — terminal 1
cd server && npm install && npm run dev      # nodemon index.js

# Client (Vite, port 5173) — terminal 2
cd client && npm install && npm run dev

# Optional — AI assistant needs a local Ollama daemon
ollama pull llama3.2
ollama serve

# Client build (also fixes Cesium asset base path for GH Pages)
cd client && npm run build      # tsc -b && vite build && node scripts/fix-cesium-pages-base.mjs
cd client && npm run preview
```

Windows: double-click `run.bat` to install deps and launch both server and client in their own windows.

There is **no lint script and no test framework** configured in either `client/package.json` or `server/package.json` — don't invent `npm run lint`/`npm test` commands. `tsc -b` (part of `client`'s build script) is the only static check.

The app runs with **zero API keys**: news falls back to keyless RSS, flights/ships fall back to simulated data, satellites use embedded TLEs, and the AI assistant degrades to a clear setup message if Ollama isn't reachable.

---

## Project at a Glance

Two independent npm packages, no workspace/monorepo tooling — install and run each separately.

| Package | Location | Stack |
|---|---|---|
| Client | `client/` | React 18 + TypeScript + Vite 5 + CesiumJS (used directly, no Resium) + Zustand + Tailwind |
| Server | `server/` | Express 4 — news aggregation + live-data proxy, stateless |

Vite dev server proxies `/api/*` to `http://localhost:5000` (`client/vite.config.ts`). In production the client is a static build (GitHub Pages, base path `/SPEN-Satellite-Network/` set via `client/gh-pages.config.mjs` + a post-build fix-up script for Cesium's static assets); the server is a separate deploy target.

---

## Client architecture (`client/src/`)

| Dir | Role |
|---|---|
| `components/` | `MapView`, `LayerControls`, `NewsSidebar`, `AIAssistant`, generic UI |
| `hooks/` | `useMapLayers`, `useLiveData`, `useNews`, `useAssistant`, `useSearch`, `useKeyboardShortcuts`, `useMapEvents`, `useTilt` |
| `data/` | `layerConfig.ts` (the 26-layer registry), `staticLayers.ts`, `mockGenerators.ts`, `searchIndex.ts`, `static/*` (GeoJSON) |
| `services/` | `cesiumService.ts` (Viewer lifecycle/theme), `layerService.ts` (entity rendering), `mapRuntime.ts`, `dataService.ts` (live-data fetch), `ollamaService.ts` (AI chat client), `satelliteTle.ts`, `sensorCones.ts`, `searchMarker.ts` |
| `store/` | Zustand: `mapStore.ts`, `newsStore.ts`, `themeStore.ts` |
| `styles/` | `theme.css` (CSS-variable color tokens per `data-theme`), `glass.css` (glassmorphism/tilt/glow classes) |

### Cesium ↔ React wiring

Cesium is deliberately **not** wrapped in a React abstraction (no Resium) — `cesiumService.ts` owns raw `Viewer` creation/teardown (`createViewer`, `applyTheme`, `resetView`, `flyToLocation`, `setSceneMode`, `zoomBy`) and `layerService.ts`'s `LayerRenderer` class owns one Cesium `CustomDataSource` per layer, imperatively adding/animating/clustering entities. Cesium entities are intentionally **kept out of Zustand** (non-serializable) — the store only tracks visibility flags, loading state, feature counts, and view-mode. `LayerRenderer` guards every entry point with `viewer.isDestroyed()` checks since a hot reload/StrictMode remount can destroy the viewer out from under still-live callers.

### The 26 intelligence layers

Single source of truth: `client/src/data/layerConfig.ts`, an array of `LayerConfig` objects (`LAYERS`, plus a `LAYER_MAP` lookup) — each with a stable `id` (also the Cesium `DataSource` name), `category` (one of 5: geopolitical, economic, maritime/aviation, crisis, tech/cyber), `geometry` (`point|line|polygon|arrow`), color, icon, description, `defaultVisible`, and — only on the 7 live layers — `liveIntervalMs`.

- **19 static layers**: GeoJSON shipped in the client bundle under `data/static/*`, loaded through `staticLayers.ts`. `GET /api/layers/static` on the server is a discovery index only, not the actual data path.
- **7 live/animated layers**: driven by `hooks/useLiveData.ts`, which polls `services/dataService.ts` (flights/ships/satellites — real APIs with simulated fallback, e.g. OpenSky, CelesTrak TLEs via `satelliteTle.ts`/`satellite.js`) or `data/mockGenerators.ts` (fully simulated: cyber threats, internet disruptions, GPS jamming) on a per-layer `liveIntervalMs` cadence, converts each source's shape to a common `MovingEntity`, and hands it to `LayerRenderer`.

Toggling a layer flips `mapStore`'s `layers[id].visible`; `useMapLayers` reacts to that state to show/hide the corresponding Cesium `CustomDataSource`.

### Zustand state (`store/`)

- `mapStore.ts` — per-layer runtime state (`visible`/`loading`/`featureCount`), view mode (`2D`/`3D`), UI panel toggles (sidebar/layer-panel/assistant — assistant and news share the right column), live-data stats (flight/ship/satellite counts), and `satelliteMode` (which TLE catalog the orbital layer renders). Exposes `selectActiveLayerCount`.
- `newsStore.ts` — news feed state.
- `themeStore.ts` — Obsidian/Ivory theme, persisted across sessions; driving `cesiumService.applyTheme()` re-skins the globe basemap/scene colors alongside CSS-token-driven panel restyling.

### AI assistant (Ollama)

`services/ollamaService.ts`'s `OllamaService` talks **directly from the browser to a local Ollama daemon** (`VITE_OLLAMA_URL`, default `http://localhost:11434`; `VITE_OLLAMA_MODEL`, default `llama3.2`) — Ollama allows localhost origins, so there is **no Express proxy hop** and the server stays stateless/uninvolved in chat. Flow:

1. `buildPrompt()` assembles an intelligence-analyst system prompt from live `ChatContext` (active layers, view mode/center/altitude, flight/ship/satellite counts, conflict/military track counts, recent headlines) plus the user's message, and instructs the model to end replies needing a layer change with an `ACTIONS: toggleLayer=<id>` trailer.
2. `streamMessage()` POSTs to `${baseUrl}/api/generate` with `stream: true` and reads Ollama's newline-delimited JSON stream token-by-token via `onToken`/`onDone`/`onError` handlers.
3. `OllamaService.stripThinking()` strips `<think>…</think>` blocks (for reasoning models); `parseActions()` extracts the `ACTIONS:` trailer into clickable `MapAction`s; `inferActions()` is a text-heuristic fallback when the model omits the trailer.
4. If the daemon is unreachable (`fetch` throws) or the model 404s, `onError` returns an actionable message (`ollama pull <model>` / `ollama serve`) instead of failing silently — this is the only failure mode to preserve when touching this file.

`hooks/useAssistant.ts` wires this service to the chat UI/`AIAssistant` component.

### News feed

`hooks/useNews.ts` polls the Express server (not Ollama, not client-side aggregation). Server-side (`server/routes/news.js`) fans out to NewsAPI + GNews + RSS (BBC/Al Jazeera/CNN/Guardian/Reuters, via `rss-parser`) in parallel, dedupes by title, classifies into 8 categories, and caches ~55s (plus a 24h emergency cache + simulated feed so the endpoint never returns empty). Auto-refresh is 60s client-side.

---

## Server (`server/`)

Plain Express 4 app (`server/index.js`), no framework/ORM. Routes in `server/routes/` (`news.js`, `layers.js`, `live.js`), middleware in `server/middleware/` (`cors.js`, `rateLimiter.js`). Config via `server/.env` (see README's env var table — `PORT`, `NEWS_API_KEY`, `GNEWS_API_KEY`, `RSS_FEEDS`, `OPENSKY_API_URL`, `CORS_ORIGINS`, `RATE_LIMIT_PER_MINUTE`). All endpoints are keyless-safe; missing provider keys just narrow which sources contribute.

---

## Theming

Both palettes (`dark`/`light`, i.e. Obsidian/Ivory) live as CSS variables in `client/src/styles/theme.css` under `:root[data-theme='dark']`/`:root[data-theme='light']`. Color channels are stored space-separated (`--c-accent: 0 212 255`) so Tailwind alpha modifiers (`bg-accent/20`) work — every token is mapped in `client/tailwind.config.js`. Adding a theme is a matter of copying one `[data-theme]` block; no component changes needed. Glass/tilt/glow surface classes (`.glass-card`, `.cyber-card` + `useTilt`, `.glow-border`, `.holo-badge`) live in `client/src/styles/glass.css`.

---

## Known deviations from typical setups (see README "Design Notes & Deviations" for rationale)

- No Resium — Cesium is driven imperatively through `layerService.ts`.
- No `framer-motion` — animations are CSS/Tailwind-keyframe driven for GPU-accelerated 60fps without a runtime dependency; `react-markdown` is the one exception, used to render assistant replies.
- AI assistant bypasses the Express server entirely and talks to Ollama straight from the browser.
