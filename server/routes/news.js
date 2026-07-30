const express = require('express');
const axios = require('axios');
const Parser = require('rss-parser');

const router = express.Router();
const rss = new Parser({ timeout: 8000 });

const CACHE_TTL_MS = 55_000; // client refreshes every 60s
const MAX_ARTICLES = 50;
let cache = { articles: [], sources: [], fetchedAt: 0 };
/** 24h emergency cache: last successful real fetch, used if every source fails. */
let lastGood = { articles: [], sources: [], fetchedAt: 0 };

/* ------------------------- Categorization (8 categories) ------------------------- */

function categorize(title) {
  const t = String(title || '').toLowerCase();
  const has = (words) => words.some((w) => t.includes(w));
  if (has(['cyber', 'hack', 'ransomware', 'breach', 'malware', 'phishing', 'ddos'])) return 'cyber';
  if (has(['war', 'conflict', 'attack', 'military', 'strike', 'missile', 'troops', 'ceasefire', 'offensive'])) return 'conflicts';
  if (has(['terror', 'intelligence', 'espionage', 'spy', 'sanction', 'border security', 'homeland'])) return 'security';
  if (has(['election', 'president', 'parliament', 'minister', 'government', 'vote', 'senate', 'coalition', 'diplomat'])) return 'politics';
  if (has(['market', 'trade', 'stock', 'financial', 'economic', 'currency', 'inflation', 'tariff', 'bank', 'gdp'])) return 'economy';
  if (has(['storm', 'hurricane', 'typhoon', 'flood', 'drought', 'temperature', 'weather', 'wildfire', 'climate', 'earthquake'])) return 'climate';
  if (has(['ai ', ' ai', 'artificial intelligence', 'tech', 'chip', 'software', 'digital', 'satellite', 'robot', 'startup'])) return 'technology';
  return 'global';
}

/* ------------------------------ Source fetchers ------------------------------ */

const DEFAULT_RSS_FEEDS = [
  { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { name: 'CNN World', url: 'http://rss.cnn.com/rss/edition_world.rss' },
  { name: 'The Guardian', url: 'https://www.theguardian.com/world/rss' },
  { name: 'Reuters', url: 'https://www.reutersagency.com/feed/?best-topics=world&post_type=best' },
];

function configuredRssFeeds() {
  const raw = process.env.RSS_FEEDS;
  if (!raw) return DEFAULT_RSS_FEEDS;
  return raw
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean)
    .map((url) => ({ name: new URL(url).hostname.replace(/^(www|feeds|rss)\./, ''), url }));
}

async function fetchRssFeed(feed) {
  const parsed = await rss.parseURL(feed.url);
  return (parsed.items || []).slice(0, 20).map((item, i) => ({
    id: `rss-${feed.name}-${item.guid || item.link || i}`,
    title: item.title || 'Untitled',
    source: feed.name,
    publishedAt: item.isoDate || item.pubDate || new Date().toISOString(),
    url: item.link || '#',
    category: categorize(item.title),
  }));
}

async function fetchNewsApi() {
  const key = process.env.NEWS_API_KEY;
  if (!key) return null;
  const base = process.env.NEWS_API_BASE || 'https://newsapi.org/v2';
  const { data } = await axios.get(`${base}/top-headlines`, {
    params: { language: 'en', pageSize: 30 },
    headers: { 'X-Api-Key': key },
    timeout: 8000,
  });
  if (!data || !Array.isArray(data.articles)) return null;
  return data.articles.map((a, i) => ({
    id: `newsapi-${i}-${a.publishedAt || ''}`,
    title: a.title || 'Untitled',
    source: (a.source && a.source.name) || 'NewsAPI',
    publishedAt: a.publishedAt || new Date().toISOString(),
    url: a.url || '#',
    category: categorize(a.title),
  }));
}

async function fetchGNews() {
  const key = process.env.GNEWS_API_KEY;
  if (!key) return null;
  const { data } = await axios.get('https://gnews.io/api/v4/top-headlines', {
    params: { lang: 'en', max: 25, token: key },
    timeout: 8000,
  });
  if (!data || !Array.isArray(data.articles)) return null;
  return data.articles.map((a, i) => ({
    id: `gnews-${i}-${a.publishedAt || ''}`,
    title: a.title || 'Untitled',
    source: (a.source && a.source.name) || 'GNews',
    publishedAt: a.publishedAt || new Date().toISOString(),
    url: a.url || '#',
    category: categorize(a.title),
  }));
}

/* ------------------------------ Aggregation ------------------------------ */

function dedupeKey(title) {
  return String(title).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 64);
}

function mergeAndDeduplicate(batches) {
  const seen = new Set();
  const merged = [];
  for (const batch of batches) {
    for (const article of batch) {
      const key = dedupeKey(article.title);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      merged.push(article);
    }
  }
  return merged.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
}

async function fetchAllNews() {
  const tasks = [
    { name: 'NewsAPI', run: fetchNewsApi },
    { name: 'GNews', run: fetchGNews },
    ...configuredRssFeeds().map((feed) => ({ name: feed.name, run: () => fetchRssFeed(feed) })),
  ];

  const settled = await Promise.allSettled(tasks.map((t) => t.run()));
  const batches = [];
  const okSources = [];
  settled.forEach((result, i) => {
    if (result.status === 'fulfilled' && Array.isArray(result.value) && result.value.length > 0) {
      batches.push(result.value);
      okSources.push(tasks[i].name);
    } else if (result.status === 'rejected') {
      console.warn(`[news] ${tasks[i].name} failed:`, result.reason && result.reason.message);
    }
  });

  return { articles: mergeAndDeduplicate(batches).slice(0, MAX_ARTICLES), sources: okSources };
}

/* --------------------------- Simulated last resort --------------------------- */

const MOCK_HEADLINES = [
  ['Security council convenes emergency session on Black Sea shipping attacks', 'Reuters'],
  ['Missile defense systems activated along eastern flank after drone incursion', 'AP News'],
  ['State-linked hackers target satellite ground stations, researchers say', 'The Record'],
  ['Chipmakers race to secure rare-earth supply after export controls', 'Financial Times'],
  ['Category 4 typhoon forces mass evacuations along coastal provinces', 'CNN'],
  ['Markets slide as shipping insurance rates spike on chokepoint risk', 'CNBC'],
  ['Coalition government collapses ahead of scheduled confidence vote', 'BBC World'],
  ['GPS jamming incidents triple along major air corridor', 'Aviation Week'],
];

function simulatedArticles() {
  const now = Date.now();
  return MOCK_HEADLINES.map(([title, source], i) => ({
    id: `mock-${now}-${i}`,
    title,
    source,
    publishedAt: new Date(now - (i * 9 + 3) * 60_000).toISOString(),
    url: 'https://news.example.com/article',
    category: categorize(title),
  }));
}

/* --------------------------------- Route --------------------------------- */

// GET /api/news?category=all&limit=20
router.get('/', async (req, res) => {
  const limit = Math.min(MAX_ARTICLES, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const category = String(req.query.category || 'all');

  try {
    if (Date.now() - cache.fetchedAt > CACHE_TTL_MS) {
      const { articles, sources } = await fetchAllNews();
      if (articles.length > 0) {
        cache = { articles, sources, fetchedAt: Date.now() };
        lastGood = cache;
      } else if (Date.now() - lastGood.fetchedAt < 24 * 3_600_000 && lastGood.articles.length > 0) {
        cache = { ...lastGood, fetchedAt: Date.now() };
      } else {
        cache = { articles: simulatedArticles(), sources: ['simulated'], fetchedAt: Date.now() };
      }
    }

    const filtered =
      category === 'all' ? cache.articles : cache.articles.filter((a) => a.category === category);
    const sliced = filtered.slice(0, limit);

    res.json({
      status: 'ok',
      articles: sliced,
      total: sliced.length,
      source: cache.sources.join(' · ') || 'simulated',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[news] Unexpected error:', err);
    res.status(500).json({ status: 'error', error: 'Failed to load news feed.' });
  }
});

module.exports = router;
