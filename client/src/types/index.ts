/** Shared TypeScript contracts for World Monitor. */

export type Severity = 'low' | 'medium' | 'high' | 'critical';
export type FeatureStatus = 'active' | 'inactive' | 'planned';

export type LayerCategoryId =
  | 'geopolitical'
  | 'economic'
  | 'maritime'
  | 'crisis'
  | 'cyber';

export type LayerGeometry = 'point' | 'line' | 'polygon' | 'arrow';

export type LayerId =
  // Geopolitical & Security
  | 'intelHotspots'
  | 'conflictZones'
  | 'militaryBases'
  | 'nuclearSites'
  | 'gammaIrradiators'
  | 'radiationWatch'
  | 'spaceports'
  | 'underseaCables'
  | 'pipelines'
  // Economic & Infrastructure
  | 'aiDataCenters'
  | 'economicCenters'
  | 'criticalMinerals'
  | 'chokepoints'
  // Maritime & Aviation
  | 'militaryActivity'
  | 'shipTraffic'
  | 'tradeRoutes'
  | 'aviation'
  // Crisis & Events
  | 'protests'
  | 'armedConflict'
  | 'displacementFlows'
  | 'climateAnomalies'
  | 'weatherAlerts'
  // Technology & Cyber
  | 'internetDisruptions'
  | 'cyberThreats'
  | 'gpsJamming'
  | 'orbitalSurveillance';

export interface LayerConfig {
  id: LayerId;
  name: string;
  icon: string;
  category: LayerCategoryId;
  color: string;
  geometry: LayerGeometry;
  description: string;
  /** Live layers poll the API / regenerate on this interval (ms). */
  liveIntervalMs?: number;
  /** Whether the layer is visible on first load. */
  defaultVisible: boolean;
}

export interface LayerCategory {
  id: LayerCategoryId;
  name: string;
  icon: string;
}

/* ------------------------------ GeoJSON ------------------------------ */

export interface PointGeometry {
  type: 'Point';
  coordinates: [number, number];
}

export interface LineGeometry {
  type: 'LineString';
  coordinates: [number, number][];
}

export interface PolygonGeometry {
  type: 'Polygon';
  coordinates: [number, number][][];
}

export type Geometry = PointGeometry | LineGeometry | PolygonGeometry;

export interface FeatureProperties {
  id: string;
  name: string;
  country?: string;
  severity?: Severity;
  description?: string;
  status?: FeatureStatus;
  type?: string;
  length_km?: number;
  updatedAt?: string;
  effectiveFrom?: string;
  effectiveTo?: string;
}

export interface Feature<G extends Geometry = Geometry> {
  type: 'Feature';
  geometry: G;
  properties: FeatureProperties;
}

export interface FeatureCollection<G extends Geometry = Geometry> {
  type: 'FeatureCollection';
  features: Feature<G>[];
}

/* ------------------------------ Live data ------------------------------ */

export interface LiveFlight {
  id: string;
  callsign: string;
  lon: number;
  lat: number;
  altitude: number;
  heading: number;
  speed: number;
  military: boolean;
  origin?: string;
}

export interface LiveShip {
  mmsi: number;
  name: string;
  lon: number;
  lat: number;
  speed: number;
  heading: number;
  shipType: string;
}

export interface LiveSatellite {
  id: string;
  name: string;
  lon: number;
  lat: number;
  alt: number;
  /** Ground-track heading in degrees (from TLE propagation). */
  heading?: number;
  /** Ground-track speed in m/s. */
  speed?: number;
  purpose: string;
}

export interface FlightsResponse {
  flights: LiveFlight[];
  source: 'opensky' | 'simulated';
  timestamp: string;
}

export interface ShipsResponse {
  positions: LiveShip[];
  source: string;
  timestamp: string;
}

export interface SatellitesResponse {
  satellites: LiveSatellite[];
  source: string;
  timestamp: string;
}

/** Which TLE catalog(s) the satellite layer renders ('none' clears it). */
export type SatelliteMode = 'satellites' | 'debris' | 'all' | 'none';

/* ------------------------------ News ------------------------------ */

export type NewsCategory =
  | 'all'
  | 'global'
  | 'conflicts'
  | 'politics'
  | 'economy'
  | 'climate'
  | 'technology'
  | 'security'
  | 'cyber';

export interface NewsArticle {
  id: string;
  title: string;
  source: string;
  publishedAt: string;
  url: string;
  category: Exclude<NewsCategory, 'all'>;
}

export interface NewsResponse {
  status: string;
  articles: NewsArticle[];
  total: number;
  source: string;
  timestamp: string;
}

/* ------------------------------ AI Assistant ------------------------------ */

export interface MapAction {
  type: 'toggleLayer' | 'zoomTo';
  target: string;
  label: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  actions?: MapAction[];
  error?: boolean;
}

export interface ChatContext {
  activeLayers: string[];
  allLayerIds: string[];
  center: [number, number];
  heightKm: number;
  mode: '2D' | '3D';
  conflictCount: number;
  militaryCount: number;
  stats: { flights: number; ships: number; satellites: number };
  headlines: string[];
}

/* ------------------------------ Search ------------------------------ */

export interface GeocodeResult {
  id: string;
  name: string;
  detail: string;
  lat: number;
  lon: number;
  kind: string;
  importance: number;
}

export interface GeocodeResponse {
  status: string;
  results: GeocodeResult[];
  source: string;
  error?: string;
  timestamp: string;
}

export type SearchResultKind = 'coordinate' | 'layer' | 'place';

export interface SearchResult {
  id: string;
  kind: SearchResultKind;
  /** Primary label. */
  name: string;
  /** Supporting line (country, layer name, address detail). */
  detail: string;
  icon: string;
  color: string;
  lat: number;
  lon: number;
  /** Camera altitude to fly to, in metres. */
  height: number;
  layerId?: LayerId;
}

/* --------------------------- Feature selection --------------------------- */

/** A map entity the user clicked, resolved for the detail card. */
export interface SelectedFeature {
  id: string;
  name: string;
  layerId?: string;
  layerName?: string;
  icon?: string;
  color?: string;
  severity?: Severity;
  status?: string;
  country?: string;
  description?: string;
  type?: string;
  lengthKm?: number;
  updatedAt?: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  lat: number;
  lon: number;
  /** Screen coordinates of the click, used to anchor the card. */
  x: number;
  y: number;
}

/* ------------------------------ Tooltip ------------------------------ */

export interface TooltipData {
  x: number;
  y: number;
  title: string;
  subtitle?: string;
  severity?: Severity;
  description?: string;
}
