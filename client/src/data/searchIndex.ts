import type { Geometry, LayerId, Severity } from '../types';
import { LAYER_MAP } from './layerConfig';
import { STATIC_LAYER_DATA } from './staticLayers';

export interface LayerSearchEntry {
  id: string;
  name: string;
  country?: string;
  severity?: Severity;
  layerId: LayerId;
  layerName: string;
  icon: string;
  color: string;
  lon: number;
  lat: number;
}

/** Representative point for any geometry type (line midpoint, polygon centroid). */
function centerOf(geometry: Geometry): [number, number] | null {
  if (geometry.type === 'Point') return geometry.coordinates;

  if (geometry.type === 'LineString') {
    const coords = geometry.coordinates;
    return coords.length > 0 ? coords[Math.floor(coords.length / 2)] : null;
  }

  const ring = geometry.coordinates[0] ?? [];
  if (ring.length === 0) return null;
  const sum = ring.reduce<[number, number]>((acc, [lon, lat]) => [acc[0] + lon, acc[1] + lat], [0, 0]);
  return [sum[0] / ring.length, sum[1] / ring.length];
}

let cachedIndex: LayerSearchEntry[] | null = null;

/** Flattens every static layer feature into a searchable list (built once). */
export function getLayerSearchIndex(): LayerSearchEntry[] {
  if (cachedIndex) return cachedIndex;

  const entries: LayerSearchEntry[] = [];
  for (const [layerId, collection] of Object.entries(STATIC_LAYER_DATA)) {
    const config = LAYER_MAP[layerId];
    if (!config) continue;

    for (const feature of collection.features) {
      const center = centerOf(feature.geometry);
      if (!center) continue;
      entries.push({
        id: feature.properties.id,
        name: feature.properties.name,
        country: feature.properties.country,
        severity: feature.properties.severity,
        layerId: config.id,
        layerName: config.name,
        icon: config.icon,
        color: config.color,
        lon: center[0],
        lat: center[1],
      });
    }
  }

  cachedIndex = entries;
  return entries;
}

/**
 * Ranked substring search over layer features.
 * Prefix matches outrank word-boundary matches, which outrank plain substrings.
 */
export function searchLayerFeatures(query: string, limit = 6): LayerSearchEntry[] {
  const needle = query.trim().toLowerCase();
  if (needle.length < 2) return [];

  const scored: Array<{ entry: LayerSearchEntry; score: number }> = [];
  for (const entry of getLayerSearchIndex()) {
    const name = entry.name.toLowerCase();
    const country = entry.country?.toLowerCase() ?? '';

    let score = 0;
    if (name.startsWith(needle)) score = 100;
    else if (new RegExp(`\\b${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(name)) score = 80;
    else if (name.includes(needle)) score = 60;
    else if (country.startsWith(needle)) score = 40;
    else if (country.includes(needle)) score = 25;

    if (score > 0) {
      // Prefer shorter names on equal relevance (less noisy matches).
      scored.push({ entry, score: score - Math.min(20, entry.name.length / 4) });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.entry);
}
