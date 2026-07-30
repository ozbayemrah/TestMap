/** App-wide constants. */

export const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? '';

/** Fixed colours for map entities (rendered by Cesium, which can't read CSS vars). */
export const SEVERITY_COLORS: Record<string, string> = {
  low: '#54a0ff',
  medium: '#feca57',
  high: '#ff6b6b',
  critical: '#ff4757',
};

/** Theme-aware equivalents for UI text — see --sev-* in styles/theme.css. */
export const SEVERITY_TEXT_VARS: Record<string, string> = {
  low: 'var(--sev-low)',
  medium: 'var(--sev-medium)',
  high: 'var(--sev-high)',
  critical: 'var(--sev-critical)',
};

export const NEWS_REFRESH_MS = 60_000;

/** Ollama chatbot configuration (client-side; Ollama allows localhost origins). */
export const OLLAMA_URL = (import.meta.env.VITE_OLLAMA_URL as string | undefined) ?? 'http://localhost:11434';
export const OLLAMA_MODEL = (import.meta.env.VITE_OLLAMA_MODEL as string | undefined) ?? 'llama3.2';
export const FLIGHTS_REFRESH_MS = 15_000;
export const SHIPS_REFRESH_MS = 30_000;
export const SATELLITES_REFRESH_MS = 60_000;
export const CYBER_REFRESH_MS = 30_000;
export const DISRUPTION_REFRESH_MS = 60_000;
export const JAMMING_REFRESH_MS = 60_000;

/** Default camera: lon=0, lat=20, height=25,000km. */
export const HOME_VIEW = { lon: 0, lat: 20, height: 25_000_000 };

/** Free CARTO basemaps (no API key needed). Attribution rendered by Cesium credits. */
export const DARK_BASEMAP_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png';
export const LIGHT_BASEMAP_URL = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png';
export const DARK_BASEMAP_SUBDOMAINS = ['a', 'b', 'c', 'd'];
export const DARK_BASEMAP_CREDIT =
  '© OpenStreetMap contributors © CARTO';

/** Globe/space colours per theme. */
export const THEME_SCENE_COLORS = {
  dark: { globe: '#04050a', space: '#04050a' },
  light: { globe: '#e9e6d8', space: '#f5f3ea' },
} as const;

export const CLUSTER_PIXEL_RANGE = 42;
export const CLUSTER_MINIMUM_SIZE = 4;
