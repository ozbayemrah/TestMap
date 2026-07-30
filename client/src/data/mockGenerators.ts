import type {
  Feature,
  FeatureCollection,
  FeatureProperties,
  LineGeometry,
  PointGeometry,
  PolygonGeometry,
  Severity,
} from '../types';
import { uid, wrapLongitude } from '../utils/helpers';

/** Compact tuple used by the curated datasets: [name, country, lon, lat, severity?, description?] */
export type PointSpec = [string, string, number, number, Severity?, string?];

const NOW_ISO = new Date().toISOString();

export function makePoint(
  idPrefix: string,
  [name, country, lon, lat, severity = 'medium', description]: PointSpec,
  extra?: Partial<FeatureProperties>,
): Feature<PointGeometry> {
  return {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [lon, lat] },
    properties: {
      id: uid(idPrefix),
      name,
      country,
      severity,
      description: description ?? `${name} — ${country}`,
      status: 'active',
      updatedAt: NOW_ISO,
      ...extra,
    },
  };
}

export function pointCollection(idPrefix: string, specs: PointSpec[]): FeatureCollection<PointGeometry> {
  return { type: 'FeatureCollection', features: specs.map((s) => makePoint(idPrefix, s)) };
}

export function makeLine(
  idPrefix: string,
  name: string,
  type: string,
  coordinates: [number, number][],
  lengthKm: number,
  status: 'active' | 'planned' | 'inactive' = 'active',
): Feature<LineGeometry> {
  return {
    type: 'Feature',
    geometry: { type: 'LineString', coordinates },
    properties: { id: uid(idPrefix), name, type, status, length_km: lengthKm, updatedAt: NOW_ISO },
  };
}

/** Builds a rough polygon ring around a center point (radius in degrees). */
export function ringAround(lon: number, lat: number, radiusDeg: number, vertices = 8): [number, number][][] {
  const ring: [number, number][] = [];
  for (let i = 0; i <= vertices; i += 1) {
    const angle = (i / vertices) * Math.PI * 2;
    // Slight irregularity so zones do not look like perfect circles.
    const wobble = 0.75 + 0.35 * Math.sin(angle * 3 + lon);
    ring.push([
      wrapLongitude(lon + Math.cos(angle) * radiusDeg * wobble),
      Math.max(-85, Math.min(85, lat + Math.sin(angle) * radiusDeg * wobble * 0.8)),
    ]);
  }
  return [ring];
}

export function makePolygon(
  idPrefix: string,
  name: string,
  severity: Severity,
  description: string,
  coordinates: [number, number][][],
  hoursValid = 48,
): Feature<PolygonGeometry> {
  const from = new Date();
  const to = new Date(from.getTime() + hoursValid * 3_600_000);
  return {
    type: 'Feature',
    geometry: { type: 'Polygon', coordinates },
    properties: {
      id: uid(idPrefix),
      name,
      severity,
      description,
      effectiveFrom: from.toISOString(),
      effectiveTo: to.toISOString(),
      updatedAt: NOW_ISO,
    },
  };
}

/* ------------------- Simulated live layers (client-side) ------------------- */

const CYBER_NODES: Array<[string, string, number, number]> = [
  ['Botnet C2 relay', 'Russia', 37.6, 55.7],
  ['Ransomware origin', 'North Korea', 125.7, 39.0],
  ['Phishing cluster', 'Nigeria', 3.4, 6.5],
  ['DDoS source', 'China', 116.4, 39.9],
  ['APT staging', 'Iran', 51.4, 35.7],
  ['Exploit market', 'Brazil', -46.6, -23.5],
  ['Credential dump hub', 'Romania', 26.1, 44.4],
  ['Financial intrusion set', 'USA', -74.0, 40.7],
  ['Supply-chain probe', 'India', 77.2, 28.6],
  ['Grid intrusion attempt', 'Ukraine', 30.5, 50.4],
  ['Telecom implant', 'Vietnam', 105.8, 21.0],
  ['SCADA probing', 'Germany', 13.4, 52.5],
];

/** Cyber threat points drift slightly and change severity every refresh. */
export function generateCyberThreats(): FeatureCollection<PointGeometry> {
  const severities: Severity[] = ['low', 'medium', 'high', 'critical'];
  return {
    type: 'FeatureCollection',
    features: CYBER_NODES.map(([name, country, lon, lat], i) => {
      const drift = () => (Math.random() - 0.5) * 4;
      return makePoint('cyber', [
        name,
        country,
        wrapLongitude(lon + drift()),
        Math.max(-80, Math.min(80, lat + drift())),
        severities[Math.floor(Math.random() * severities.length)],
        `Observed ${name.toLowerCase()} activity (${['TCP flood', 'credential stuffing', 'zero-day exploit', 'beaconing'][i % 4]}).`,
      ]);
    }),
  };
}

const DISRUPTION_REGIONS: Array<[string, number, number]> = [
  ['Northern Myanmar blackout', 96.1, 22.0],
  ['Sudan connectivity loss', 32.5, 15.6],
  ['Iran throttling event', 53.7, 32.4],
  ['Pakistan mobile shutdown', 71.5, 30.2],
  ['Ethiopia regional outage', 39.5, 9.0],
  ['Cuba service degradation', -79.5, 21.5],
  ['Venezuela grid outage', -66.9, 10.5],
  ['Bangladesh curfew shutdown', 90.4, 23.8],
];

/** A rotating subset of outage polygons appears each refresh. */
export function generateInternetDisruptions(): FeatureCollection<PolygonGeometry> {
  const active = DISRUPTION_REGIONS.filter(() => Math.random() > 0.35);
  const chosen = active.length > 0 ? active : [DISRUPTION_REGIONS[0]];
  return {
    type: 'FeatureCollection',
    features: chosen.map(([name, lon, lat]) =>
      makePolygon(
        'netout',
        name,
        Math.random() > 0.5 ? 'high' : 'medium',
        'National or regional internet disruption detected by probe network.',
        ringAround(lon, lat, 2 + Math.random() * 2.5),
        6,
      ),
    ),
  };
}

const JAMMING_REGIONS: Array<[string, number, number]> = [
  ['Kaliningrad GNSS interference', 20.5, 54.7],
  ['Black Sea spoofing zone', 31.0, 43.5],
  ['Eastern Mediterranean jamming', 34.5, 34.0],
  ['Persian Gulf interference', 52.0, 26.5],
  ['Korean DMZ jamming', 127.0, 38.3],
  ['Northern Norway interference', 24.0, 69.5],
  ['Red Sea spoofing corridor', 41.0, 15.5],
];

export function generateGpsJamming(): FeatureCollection<PolygonGeometry> {
  const active = JAMMING_REGIONS.filter(() => Math.random() > 0.25);
  const chosen = active.length > 0 ? active : [JAMMING_REGIONS[0]];
  return {
    type: 'FeatureCollection',
    features: chosen.map(([name, lon, lat]) =>
      makePolygon(
        'gpsjam',
        name,
        Math.random() > 0.6 ? 'critical' : 'high',
        `GNSS interference measured, intensity ${(40 + Math.random() * 60).toFixed(0)} dB-Hz drop.`,
        ringAround(lon, lat, 1.5 + Math.random() * 2),
        12,
      ),
    ),
  };
}
