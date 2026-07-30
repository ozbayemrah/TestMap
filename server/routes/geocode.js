const express = require('express');
const axios = require('axios');

const router = express.Router();

const NOMINATIM_URL = process.env.NOMINATIM_URL || 'https://nominatim.openstreetmap.org/search';
/** Nominatim's usage policy requires an identifying User-Agent. */
const USER_AGENT = 'SPENDashboard/2.0 (global intelligence dashboard; self-hosted)';
const CACHE_TTL_MS = 10 * 60_000;
const MAX_CACHE_ENTRIES = 300;
/** Policy: at most 1 upstream request per second. */
const MIN_UPSTREAM_INTERVAL_MS = 1100;

const cache = new Map();
let upstreamChain = Promise.resolve();
let lastUpstreamAt = 0;

function readCache(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return hit.results;
}

function writeCache(key, results) {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    // Drop the oldest inserted key (Map preserves insertion order).
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { results, at: Date.now() });
}

/** Serializes upstream calls so they never exceed 1 req/sec. */
function scheduleUpstream(task) {
  const run = upstreamChain.then(async () => {
    const wait = Math.max(0, MIN_UPSTREAM_INTERVAL_MS - (Date.now() - lastUpstreamAt));
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    lastUpstreamAt = Date.now();
    return task();
  });
  // Keep the chain alive even when a call rejects.
  upstreamChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

/** Trims Nominatim's verbose display_name into a name + supporting detail. */
function normalize(item) {
  const parts = String(item.display_name || '').split(',').map((p) => p.trim());
  const name = item.name || parts[0] || 'Unknown location';
  const detail = parts.slice(1).join(', ');
  return {
    id: `osm-${item.osm_type || 'x'}-${item.osm_id || Math.random().toString(36).slice(2)}`,
    name,
    detail,
    lat: Number(item.lat),
    lon: Number(item.lon),
    kind: item.addresstype || item.type || item.class || 'place',
    importance: typeof item.importance === 'number' ? item.importance : 0,
  };
}

// GET /api/geocode?q=paris
router.get('/', async (req, res) => {
  const query = String(req.query.q || '').trim();
  if (query.length < 2) {
    res.json({ status: 'ok', results: [], source: 'none', timestamp: new Date().toISOString() });
    return;
  }

  const key = query.toLowerCase();
  const cached = readCache(key);
  if (cached) {
    res.json({ status: 'ok', results: cached, source: 'cache', timestamp: new Date().toISOString() });
    return;
  }

  try {
    const { data } = await scheduleUpstream(() =>
      axios.get(NOMINATIM_URL, {
        params: { q: query, format: 'jsonv2', limit: 6, 'accept-language': 'en' },
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        timeout: 8000,
      }),
    );

    const results = (Array.isArray(data) ? data : [])
      .map(normalize)
      .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lon));

    writeCache(key, results);
    res.json({ status: 'ok', results, source: 'nominatim', timestamp: new Date().toISOString() });
  } catch (err) {
    console.warn('[geocode] lookup failed:', err.message);
    // Soft-fail: the client still has coordinate parsing and layer search.
    res.json({
      status: 'degraded',
      results: [],
      source: 'unavailable',
      error: 'Geocoding service unavailable.',
      timestamp: new Date().toISOString(),
    });
  }
});

module.exports = router;
