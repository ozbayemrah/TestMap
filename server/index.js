require('dotenv').config();
const express = require('express');
const corsMiddleware = require('./middleware/cors');
const rateLimiter = require('./middleware/rateLimiter');
const newsRouter = require('./routes/news');
const layersRouter = require('./routes/layers');
const liveRouter = require('./routes/live');
const geocodeRouter = require('./routes/geocode');

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.disable('x-powered-by');
app.use(corsMiddleware);
app.use(express.json({ limit: '100kb' }));
app.use('/api', rateLimiter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

app.use('/api/news', newsRouter);
app.use('/api/layers', layersRouter);
app.use('/api/layers/live', liveRouter);
app.use('/api/geocode', geocodeRouter);

// 404 for unknown API paths.
app.use('/api', (_req, res) => {
  res.status(404).json({ status: 'error', error: 'Endpoint not found.' });
});

// Central error handler — never leak stack traces to clients.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[server] Unhandled error:', err);
  res.status(500).json({ status: 'error', error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`SPEN API listening on http://localhost:${PORT}`);
  const newsSources = ['RSS (BBC/Al Jazeera/CNN/Guardian/Reuters)'];
  if (process.env.NEWS_API_KEY) newsSources.unshift('NewsAPI');
  if (process.env.GNEWS_API_KEY) newsSources.push('GNews');
  console.log(`  News sources: ${newsSources.join(', ')}`);
});
