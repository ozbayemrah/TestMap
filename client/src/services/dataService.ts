import axios from 'axios';
import type {
  FlightsResponse,
  GeocodeResponse,
  NewsCategory,
  NewsResponse,
  SatelliteMode,
  SatellitesResponse,
  ShipsResponse,
} from '../types';
import { fetchClientSatellites } from './satelliteTle';
import { API_BASE } from '../utils/constants';

const http = axios.create({
  baseURL: `${API_BASE}/api`,
  timeout: 12_000,
});

export async function fetchNews(category: NewsCategory, limit = 20): Promise<NewsResponse> {
  const { data } = await http.get<NewsResponse>('/news', { params: { category, limit } });
  return data;
}

export async function fetchFlights(): Promise<FlightsResponse> {
  const { data } = await http.get<FlightsResponse>('/layers/live/flights');
  return data;
}

export async function fetchShips(): Promise<ShipsResponse> {
  const { data } = await http.get<ShipsResponse>('/layers/live/ships');
  return data;
}

export async function fetchSatellites(mode: SatelliteMode = 'satellites'): Promise<SatellitesResponse> {
  try {
    const { data } = await http.get<SatellitesResponse>('/layers/live/satellites', { params: { mode } });
    return data;
  } catch {
    // No backend reachable (e.g. the static GitHub Pages deploy) — compute
    // positions straight from CelesTrak in the browser instead.
    const satellites = await fetchClientSatellites(mode);
    return { satellites, source: 'client-tle-propagation', timestamp: new Date().toISOString() };
  }
}

/** Place-name lookup, proxied through the server (cached, rate-limited). */
export async function geocode(query: string, signal?: AbortSignal): Promise<GeocodeResponse> {
  const { data } = await http.get<GeocodeResponse>('/geocode', { params: { q: query }, signal });
  return data;
}
