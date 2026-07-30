import type { LayerCategory, LayerConfig } from '../types';
import {
  CYBER_REFRESH_MS,
  DISRUPTION_REFRESH_MS,
  FLIGHTS_REFRESH_MS,
  JAMMING_REFRESH_MS,
  SATELLITES_REFRESH_MS,
  SHIPS_REFRESH_MS,
} from '../utils/constants';

export const LAYER_CATEGORIES: LayerCategory[] = [
  { id: 'geopolitical', name: 'Geopolitical & Security', icon: '🎯' },
  { id: 'economic', name: 'Economic & Infrastructure', icon: '💰' },
  { id: 'maritime', name: 'Maritime & Aviation', icon: '🚢' },
  { id: 'crisis', name: 'Crisis & Events', icon: '⚠' },
  { id: 'cyber', name: 'Technology & Cyber', icon: '🛡' },
];

/** All 26 layers, per the World Monitor v2 specification. */
export const LAYERS: LayerConfig[] = [
  // ---- Category 1: Geopolitical & Security (9) ----
  { id: 'intelHotspots', name: 'Intel Hotspots', icon: '🎯', category: 'geopolitical', color: '#FF6B6B', geometry: 'point', description: 'Areas of elevated intelligence interest and activity.', defaultVisible: true },
  { id: 'conflictZones', name: 'Conflict Zones', icon: '⚔', category: 'geopolitical', color: '#FF4757', geometry: 'polygon', description: 'Active armed-conflict regions (2026).', defaultVisible: true },
  { id: 'militaryBases', name: 'Military Bases', icon: '🏛', category: 'geopolitical', color: '#2ED573', geometry: 'point', description: 'Major military installations worldwide.', defaultVisible: true },
  { id: 'nuclearSites', name: 'Nuclear Sites', icon: '☢', category: 'geopolitical', color: '#FFA502', geometry: 'point', description: 'Nuclear power and research facilities.', defaultVisible: false },
  { id: 'gammaIrradiators', name: 'Gamma Irradiators', icon: '⚠', category: 'geopolitical', color: '#FF6348', geometry: 'point', description: 'Industrial gamma irradiation facilities.', defaultVisible: false },
  { id: 'radiationWatch', name: 'Radiation Watch', icon: '☢', category: 'geopolitical', color: '#E056A0', geometry: 'point', description: 'Radiation monitoring stations and readings.', defaultVisible: false },
  { id: 'spaceports', name: 'Spaceports', icon: '🚀', category: 'geopolitical', color: '#7C5CFC', geometry: 'point', description: 'Orbital launch complexes.', defaultVisible: false },
  { id: 'underseaCables', name: 'Undersea Cables', icon: '🔌', category: 'geopolitical', color: '#4BC0C0', geometry: 'line', description: 'Submarine fiber-optic communications cables.', defaultVisible: true },
  { id: 'pipelines', name: 'Pipelines', icon: '🛢', category: 'geopolitical', color: '#FFB142', geometry: 'line', description: 'Major oil and gas pipelines.', defaultVisible: false },

  // ---- Category 2: Economic & Infrastructure (4) ----
  { id: 'aiDataCenters', name: 'AI Data Centers', icon: '🖥', category: 'economic', color: '#00D2D3', geometry: 'point', description: 'Hyperscale AI compute clusters.', defaultVisible: false },
  { id: 'economicCenters', name: 'Economic Centers', icon: '💰', category: 'economic', color: '#F9CA24', geometry: 'point', description: 'Global financial hubs and exchanges.', defaultVisible: false },
  { id: 'criticalMinerals', name: 'Critical Minerals', icon: '💎', category: 'economic', color: '#6AB04C', geometry: 'point', description: 'Strategic mineral extraction sites.', defaultVisible: false },
  { id: 'chokepoints', name: 'Chokepoints', icon: '⚓', category: 'economic', color: '#E77F67', geometry: 'point', description: 'Critical maritime straits and canals.', defaultVisible: true },

  // ---- Category 3: Maritime & Aviation (4) ----
  { id: 'militaryActivity', name: 'Military Activity', icon: '✈', category: 'maritime', color: '#FF6B81', geometry: 'point', description: 'Live military aircraft tracks.', liveIntervalMs: FLIGHTS_REFRESH_MS, defaultVisible: false },
  { id: 'shipTraffic', name: 'Ship Traffic', icon: '🚢', category: 'maritime', color: '#70A1FF', geometry: 'point', description: 'Live AIS vessel positions.', liveIntervalMs: SHIPS_REFRESH_MS, defaultVisible: false },
  { id: 'tradeRoutes', name: 'Trade Routes', icon: '⚓', category: 'maritime', color: '#FDA7DF', geometry: 'line', description: 'Principal maritime trade corridors.', defaultVisible: false },
  { id: 'aviation', name: 'Aviation', icon: '✈', category: 'maritime', color: '#A29BFE', geometry: 'point', description: 'Live commercial flight positions.', liveIntervalMs: FLIGHTS_REFRESH_MS, defaultVisible: true },

  // ---- Category 4: Crisis & Events (5) ----
  { id: 'protests', name: 'Protests', icon: '📢', category: 'crisis', color: '#F368E0', geometry: 'point', description: 'Recent civil demonstrations and unrest.', defaultVisible: false },
  { id: 'armedConflict', name: 'Armed Conflict Events', icon: '⚔', category: 'crisis', color: '#EE5A24', geometry: 'point', description: 'Recorded kinetic events and clashes.', defaultVisible: false },
  { id: 'displacementFlows', name: 'Displacement Flows', icon: '👥', category: 'crisis', color: '#00B894', geometry: 'arrow', description: 'Population displacement corridors.', defaultVisible: false },
  { id: 'climateAnomalies', name: 'Climate Anomalies', icon: '🌫', category: 'crisis', color: '#FDCB6E', geometry: 'polygon', description: 'Regions with abnormal climate signals.', defaultVisible: false },
  { id: 'weatherAlerts', name: 'Weather Alerts', icon: '⛈', category: 'crisis', color: '#6C5CE7', geometry: 'polygon', description: 'Active severe weather warnings.', defaultVisible: false },

  // ---- Category 5: Technology & Cyber (4) ----
  { id: 'internetDisruptions', name: 'Internet Disruptions', icon: '📡', category: 'cyber', color: '#FD7272', geometry: 'polygon', description: 'Regional internet outages and throttling.', liveIntervalMs: DISRUPTION_REFRESH_MS, defaultVisible: false },
  { id: 'cyberThreats', name: 'Cyber Threats', icon: '🛡', category: 'cyber', color: '#55E6C1', geometry: 'point', description: 'Live cyber attack origins and targets.', liveIntervalMs: CYBER_REFRESH_MS, defaultVisible: false },
  { id: 'gpsJamming', name: 'GPS Jamming', icon: '📡', category: 'cyber', color: '#FC5C65', geometry: 'polygon', description: 'GNSS interference and spoofing zones.', liveIntervalMs: JAMMING_REFRESH_MS, defaultVisible: false },
  { id: 'orbitalSurveillance', name: 'Orbital Surveillance', icon: '🛰', category: 'cyber', color: '#8395a7', geometry: 'point', description: 'Live reconnaissance satellite positions.', liveIntervalMs: SATELLITES_REFRESH_MS, defaultVisible: true },
];

export const LAYER_MAP: Record<string, LayerConfig> = Object.fromEntries(
  LAYERS.map((l) => [l.id, l]),
);

export const LIVE_LAYER_IDS = LAYERS.filter((l) => l.liveIntervalMs !== undefined).map((l) => l.id);
export const STATIC_LAYER_IDS = LAYERS.filter((l) => l.liveIntervalMs === undefined).map((l) => l.id);
