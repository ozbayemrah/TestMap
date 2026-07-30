const express = require('express');

const router = express.Router();

/**
 * Static layer GeoJSON ships inside the client bundle (client/src/data/*) so
 * the map renders instantly and works offline. This endpoint exposes the
 * layer index so external consumers can discover what the app renders.
 */
const STATIC_LAYER_INDEX = [
  { id: 'intelHotspots', name: 'Intel Hotspots', geometry: 'point' },
  { id: 'conflictZones', name: 'Conflict Zones', geometry: 'polygon' },
  { id: 'militaryBases', name: 'Military Bases', geometry: 'point' },
  { id: 'nuclearSites', name: 'Nuclear Sites', geometry: 'point' },
  { id: 'gammaIrradiators', name: 'Gamma Irradiators', geometry: 'point' },
  { id: 'radiationWatch', name: 'Radiation Watch', geometry: 'point' },
  { id: 'spaceports', name: 'Spaceports', geometry: 'point' },
  { id: 'underseaCables', name: 'Undersea Cables', geometry: 'line' },
  { id: 'pipelines', name: 'Pipelines', geometry: 'line' },
  { id: 'aiDataCenters', name: 'AI Data Centers', geometry: 'point' },
  { id: 'economicCenters', name: 'Economic Centers', geometry: 'point' },
  { id: 'criticalMinerals', name: 'Critical Minerals', geometry: 'point' },
  { id: 'chokepoints', name: 'Chokepoints', geometry: 'point' },
  { id: 'tradeRoutes', name: 'Trade Routes', geometry: 'line' },
  { id: 'protests', name: 'Protests', geometry: 'point' },
  { id: 'armedConflict', name: 'Armed Conflict Events', geometry: 'point' },
  { id: 'displacementFlows', name: 'Displacement Flows', geometry: 'arrow' },
  { id: 'climateAnomalies', name: 'Climate Anomalies', geometry: 'polygon' },
  { id: 'weatherAlerts', name: 'Weather Alerts', geometry: 'polygon' },
];

// GET /api/layers/static
router.get('/static', (_req, res) => {
  res.json({
    status: 'ok',
    layers: STATIC_LAYER_INDEX,
    note: 'Static GeoJSON is bundled with the client for instant rendering; live layers are served under /api/layers/live/*.',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
