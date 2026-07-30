import { useCallback, useEffect, useRef, useState } from 'react';
import { searchLayerFeatures } from '../data/searchIndex';
import { flyToLocation } from '../services/cesiumService';
import { geocode } from '../services/dataService';
import { getMapRuntime } from '../services/mapRuntime';
import { clearSearchMarker, setSearchMarker } from '../services/searchMarker';
import { useMapStore } from '../store/mapStore';
import type { SearchResult } from '../types';
import { parseCoordinates } from '../utils/coordinates';

const DEBOUNCE_MS = 300;
/** Camera altitude per result type (metres). */
const HEIGHT_COORDINATE = 250_000;
const HEIGHT_LAYER_FEATURE = 600_000;
const HEIGHT_PLACE = 400_000;

/** Rough altitude from an OSM place type — countries need a wider view than streets. */
function heightForKind(kind: string): number {
  const k = kind.toLowerCase();
  if (/(country|continent)/.test(k)) return 4_500_000;
  if (/(state|region|province|county|island)/.test(k)) return 1_200_000;
  if (/(city|town|municipality|village)/.test(k)) return 120_000;
  if (/(suburb|neighbourhood|road|street|building|house|amenity)/.test(k)) return 20_000;
  return HEIGHT_PLACE;
}

export function useSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const setLayerVisible = useMapStore((s) => s.setLayerVisible);

  useEffect(() => {
    const text = query.trim();
    abortRef.current?.abort();

    if (text.length < 2) {
      setResults([]);
      setLoading(false);
      setError(null);
      return undefined;
    }

    // Coordinates resolve instantly and locally — no lookup needed.
    const coordinate = parseCoordinates(text);
    const local: SearchResult[] = coordinate
      ? [
          {
            id: 'coordinate',
            kind: 'coordinate',
            name: coordinate.label,
            detail: 'Coordinates',
            icon: '📍',
            color: '#00d4ff',
            lat: coordinate.lat,
            lon: coordinate.lon,
            height: HEIGHT_COORDINATE,
          },
        ]
      : [];

    // Matches inside the 26 intel layers.
    for (const entry of searchLayerFeatures(text)) {
      local.push({
        id: `layer-${entry.id}`,
        kind: 'layer',
        name: entry.name,
        detail: [entry.layerName, entry.country].filter(Boolean).join(' · '),
        icon: entry.icon,
        color: entry.color,
        lat: entry.lat,
        lon: entry.lon,
        height: HEIGHT_LAYER_FEATURE,
        layerId: entry.layerId,
      });
    }

    setResults(local);
    setError(null);

    // Coordinates are unambiguous — skip the network round-trip entirely.
    if (coordinate) {
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;

    const timer = window.setTimeout(async () => {
      try {
        const response = await geocode(text, controller.signal);
        if (controller.signal.aborted) return;

        const places: SearchResult[] = response.results.map((r) => ({
          id: r.id,
          kind: 'place',
          name: r.name,
          detail: r.detail || r.kind,
          icon: '🌐',
          color: '#8892b0',
          lat: r.lat,
          lon: r.lon,
          height: heightForKind(r.kind),
        }));

        setResults([...local, ...places]);
        if (local.length === 0 && places.length === 0) {
          setError(response.source === 'unavailable' ? 'Geocoding unavailable — try coordinates.' : 'No matches found.');
        }
      } catch (err) {
        if (controller.signal.aborted || (err as { code?: string }).code === 'ERR_CANCELED') return;
        if (local.length === 0) setError('Search unavailable. Is the API server running?');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  /** Flies the camera to a result and marks it. */
  const goTo = useCallback(
    (result: SearchResult) => {
      const runtime = getMapRuntime();
      if (!runtime || runtime.viewer.isDestroyed()) return;
      flyToLocation(runtime.viewer, result.lon, result.lat, result.height);

      if (result.layerId) {
        // The layer feature is its own marker — reveal it and clear any generic
        // pin, so clicking it opens the full detail card instead of the pin's.
        setLayerVisible(result.layerId, true);
        clearSearchMarker(runtime.viewer);
      } else {
        setSearchMarker(runtime.viewer, result.lon, result.lat, result.name);
      }
    },
    [setLayerVisible],
  );

  return { query, setQuery, results, loading, error, goTo };
}
