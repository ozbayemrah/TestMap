/**
 * Minimal in-memory sliding-window rate limiter (no external dependency).
 * Default: 120 requests per minute per IP.
 */
const WINDOW_MS = 60_000;
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_PER_MINUTE || 120);

const hits = new Map();

// Periodically drop stale windows so the map cannot grow unbounded.
setInterval(() => {
  const cutoff = Date.now() - WINDOW_MS;
  for (const [ip, timestamps] of hits) {
    const fresh = timestamps.filter((t) => t > cutoff);
    if (fresh.length === 0) {
      hits.delete(ip);
    } else {
      hits.set(ip, fresh);
    }
  }
}, WINDOW_MS).unref();

module.exports = function rateLimiter(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const cutoff = now - WINDOW_MS;
  const timestamps = (hits.get(ip) || []).filter((t) => t > cutoff);
  timestamps.push(now);
  hits.set(ip, timestamps);

  if (timestamps.length > MAX_REQUESTS) {
    res.status(429).json({ status: 'error', error: 'Rate limit exceeded. Try again shortly.' });
    return;
  }
  next();
};
