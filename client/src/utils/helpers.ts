/** Small pure helpers shared across the app. */

/** "3m ago" style relative time from an ISO timestamp. */
export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Wrap longitude into [-180, 180]. */
export function wrapLongitude(lon: number): number {
  let x = lon;
  while (x > 180) x -= 360;
  while (x < -180) x += 360;
  return x;
}

/** Deterministic-ish unique id without crypto dependency (SSR/test safe). */
export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function formatCount(n: number): string {
  return n.toLocaleString('en-US');
}

/** Simple keyword categorizer mirrored on the server (8 categories). */
export function categorizeHeadline(
  title: string,
): 'global' | 'conflicts' | 'politics' | 'economy' | 'climate' | 'technology' | 'security' | 'cyber' {
  const t = title.toLowerCase();
  const has = (words: string[]) => words.some((w) => t.includes(w));
  if (has(['cyber', 'hack', 'ransomware', 'breach', 'malware', 'phishing', 'ddos'])) return 'cyber';
  if (has(['war', 'conflict', 'attack', 'military', 'strike', 'missile', 'troops', 'ceasefire', 'offensive'])) return 'conflicts';
  if (has(['terror', 'intelligence', 'espionage', 'spy', 'sanction', 'homeland'])) return 'security';
  if (has(['election', 'president', 'parliament', 'minister', 'government', 'vote', 'senate', 'coalition', 'diplomat'])) return 'politics';
  if (has(['market', 'trade', 'stock', 'financial', 'economic', 'currency', 'inflation', 'tariff', 'bank', 'gdp'])) return 'economy';
  if (has(['storm', 'hurricane', 'typhoon', 'flood', 'drought', 'weather', 'wildfire', 'climate', 'earthquake'])) return 'climate';
  if (has(['artificial intelligence', 'tech', 'chip', 'software', 'digital', 'satellite', 'robot', 'startup'])) return 'technology';
  return 'global';
}
