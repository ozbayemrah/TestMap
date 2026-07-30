# VELA NETWORK — Constellation Operations Console

A fictional satellite-fleet operations dashboard: a live world map with simulated
orbital ground-tracks for ~37 fictional satellites (LEO / MEO / GEO), a fleet list,
a telemetry detail panel, and a scrolling event log. Everything — satellites,
telemetry, statuses, events — is simulated fiction for demo purposes.

Single static file, no build step, no backend.

## Deploy to GitHub Pages

1. Create a new GitHub repo (or use an existing one).
2. Add `index.html` to the **root** of the repo (or to a `/docs` folder — your choice).
3. Push to GitHub.
4. In the repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch.**
   Pick the branch and `/ (root)` (or `/docs`) folder, then Save.
5. GitHub gives you a URL like `https://<username>.github.io/<repo>/` — that's it, live.

No API keys, no server, no build tooling. It fetches two public CDN resources at
runtime in the visitor's browser:
- `d3` + `topojson-client` (map rendering)
- `world-atlas` country boundaries (`countries-110m.json`)

If a visitor is offline or a CDN is blocked, the map still renders (graticule +
satellites) — only the country outlines silently fail to load.

## Customizing

Everything lives in one file, `index.html`:
- **Fleet composition** — edit `makeFleet()` (counts, orbit classes, roles).
- **Colors / type** — CSS custom properties at the top of the `<style>` block.
- **Simulated speed** — `SIM_SPEED` constant (simulated minutes per real second).
- **Log message templates** — `LOG_TEMPLATES` array.

## Browser support

Modern evergreen browsers (Chrome, Firefox, Safari, Edge). Uses CSS Grid,
`requestAnimationFrame`, and ES6+. Respects `prefers-reduced-motion`.
