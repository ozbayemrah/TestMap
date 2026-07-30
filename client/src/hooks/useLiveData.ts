import { useEffect } from 'react';
import { LAYER_MAP } from '../data/layerConfig';
import {
  generateCyberThreats,
  generateGpsJamming,
  generateInternetDisruptions,
} from '../data/mockGenerators';
import { fetchFlights, fetchSatellites, fetchShips } from '../services/dataService';
import type { MovingEntity } from '../services/layerService';
import { coneColorFor } from '../services/sensorCones';
import { useMapStore } from '../store/mapStore';
import type { LiveFlight, LiveSatellite, LiveShip } from '../types';
import {
  CYBER_REFRESH_MS,
  DISRUPTION_REFRESH_MS,
  FLIGHTS_REFRESH_MS,
  JAMMING_REFRESH_MS,
  SATELLITES_REFRESH_MS,
  SHIPS_REFRESH_MS,
} from '../utils/constants';
import { useMapRuntime } from './useMapLayers';

function flightToMover(f: LiveFlight): MovingEntity {
  return {
    id: f.id,
    name: f.callsign || f.id,
    lon: f.lon,
    lat: f.lat,
    alt: f.altitude,
    headingDeg: f.heading,
    speedMps: f.speed,
    severity: f.military ? 'high' : 'low',
    description: `${f.military ? 'Military' : 'Commercial'} track · FL${Math.round(f.altitude / 30.48)} · ${Math.round(f.speed * 1.944)} kt${f.origin ? ` · ${f.origin}` : ''}`,
  };
}

function shipToMover(s: LiveShip): MovingEntity {
  return {
    id: String(s.mmsi),
    name: s.name,
    lon: s.lon,
    lat: s.lat,
    alt: 0,
    headingDeg: s.heading,
    speedMps: s.speed * 0.5144,
    severity: 'low',
    description: `${s.shipType} · ${s.speed.toFixed(1)} kt · MMSI ${s.mmsi}`,
  };
}

function satToMover(s: LiveSatellite): MovingEntity {
  return {
    id: s.id,
    name: s.name,
    lon: s.lon,
    lat: s.lat,
    alt: s.alt * 1000,
    headingDeg: s.heading ?? 0,
    speedMps: s.speed ?? 0,
    severity: 'medium',
    description: `${s.purpose} · alt ${Math.round(s.alt)} km`,
    coneColor: coneColorFor(s.purpose, s.id),
    // Debris doesn't observe anything — no sensor cone, just a hazard marker.
    noCone: s.purpose === 'Debris',
  };
}

/** Generic polling effect helper. */
function usePoll(active: boolean, intervalMs: number, tick: () => void | Promise<void>): void {
  useEffect(() => {
    if (!active) return undefined;
    void tick();
    const timer = window.setInterval(() => void tick(), intervalMs);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, intervalMs]);
}

/**
 * Drives the 7 live layers: flights (aviation + military), ships, satellites
 * from the API; cyber threats, internet disruptions and GPS jamming simulated
 * client-side.
 */
export function useLiveData(): void {
  const runtime = useMapRuntime();
  const layers = useMapStore((s) => s.layers);
  const setStats = useMapStore((s) => s.setStats);
  const setLayerFeatureCount = useMapStore((s) => s.setLayerFeatureCount);
  const satelliteMode = useMapStore((s) => s.satelliteMode);

  const flightsActive = layers.aviation.visible || layers.militaryActivity.visible;

  // Flights feed both the `aviation` and `militaryActivity` layers.
  usePoll(Boolean(runtime), FLIGHTS_REFRESH_MS, async () => {
    if (!runtime) return;
    try {
      const { flights } = await fetchFlights();
      setStats({ flights: flights.length });
      if (!flightsActive) return;
      const civilian = flights.filter((f) => !f.military).map(flightToMover);
      const military = flights.filter((f) => f.military).map(flightToMover);
      setLayerFeatureCount('aviation', runtime.renderer.updateMoving(LAYER_MAP.aviation, civilian, FLIGHTS_REFRESH_MS));
      setLayerFeatureCount(
        'militaryActivity',
        runtime.renderer.updateMoving(LAYER_MAP.militaryActivity, military, FLIGHTS_REFRESH_MS),
      );
    } catch {
      // Server offline — leave previous tracks in place.
    }
  });

  usePoll(Boolean(runtime), SHIPS_REFRESH_MS, async () => {
    if (!runtime) return;
    try {
      const { positions } = await fetchShips();
      setStats({ ships: positions.length });
      if (!layers.shipTraffic.visible) return;
      setLayerFeatureCount(
        'shipTraffic',
        runtime.renderer.updateMoving(LAYER_MAP.shipTraffic, positions.map(shipToMover), SHIPS_REFRESH_MS),
      );
    } catch {
      /* server offline */
    }
  });

  // Its own effect (rather than usePoll) so switching satellite watch modes
  // tears down the old interval and fetches the new catalog immediately.
  useEffect(() => {
    if (!runtime) return undefined;
    if (satelliteMode === 'none') {
      setStats({ satellites: 0 });
      setLayerFeatureCount('orbitalSurveillance', runtime.renderer.updateMoving(LAYER_MAP.orbitalSurveillance, [], SATELLITES_REFRESH_MS));
      return undefined;
    }
    let cancelled = false;
    const tick = async () => {
      try {
        const { satellites } = await fetchSatellites(satelliteMode);
        if (cancelled) return;
        setStats({ satellites: satellites.length });
        if (!layers.orbitalSurveillance.visible) return;
        setLayerFeatureCount(
          'orbitalSurveillance',
          runtime.renderer.updateMoving(LAYER_MAP.orbitalSurveillance, satellites.map(satToMover), SATELLITES_REFRESH_MS),
        );
      } catch (err) {
        console.error('[useLiveData] satellites tick failed:', err);
      }
    };
    void tick();
    const timer = window.setInterval(() => void tick(), SATELLITES_REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(runtime), satelliteMode]);

  // Simulated dynamic layers (client-side generators).
  usePoll(Boolean(runtime) && layers.cyberThreats.visible, CYBER_REFRESH_MS, () => {
    if (!runtime) return;
    setLayerFeatureCount(
      'cyberThreats',
      runtime.renderer.replaceCollection(LAYER_MAP.cyberThreats, generateCyberThreats()),
    );
  });

  usePoll(Boolean(runtime) && layers.internetDisruptions.visible, DISRUPTION_REFRESH_MS, () => {
    if (!runtime) return;
    setLayerFeatureCount(
      'internetDisruptions',
      runtime.renderer.replaceCollection(LAYER_MAP.internetDisruptions, generateInternetDisruptions()),
    );
  });

  usePoll(Boolean(runtime) && layers.gpsJamming.visible, JAMMING_REFRESH_MS, () => {
    if (!runtime) return;
    setLayerFeatureCount(
      'gpsJamming',
      runtime.renderer.replaceCollection(LAYER_MAP.gpsJamming, generateGpsJamming()),
    );
  });
}
