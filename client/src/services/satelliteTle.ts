import axios from 'axios';
import * as satellite from 'satellite.js';
import type { LiveSatellite, SatelliteMode } from '../types';

/**
 * Browser-side fallback for satellite/debris positions when no backend is
 * reachable (e.g. the static GitHub Pages deploy). CelesTrak serves TLEs with
 * an open CORS policy, so the same TLE-propagation the Express server does
 * can run directly in the client with satellite.js.
 */

const DEBRIS_GROUPS = ['fengyun-1c-debris', 'iridium-33-debris', 'cosmos-2251-debris'];
const MAX_RECORDS_PER_GROUP = 60;

interface SatRecord {
  name: string;
  satrec: satellite.SatRec;
}

let satRecordsCache: SatRecord[] | null = null;
let debrisRecordsCache: SatRecord[] | null = null;

function classifyPurpose(name: string): string {
  const n = name.toUpperCase();
  if (/\bDEB\b/.test(n)) return 'Debris';
  if (/(USA |KH-|COSMOS|YAOGAN|OFEK|LACROSSE)/.test(n)) return 'Reconnaissance';
  if (/(STARLINK|IRIDIUM|INTELSAT|SES |ONEWEB)/.test(n)) return 'Communications';
  if (/(NOAA|METEOR|METOP|GOES|HIMAWARI|SENTINEL|LANDSAT|TERRA|AQUA|HST)/.test(n)) return 'Earth observation';
  if (/(NAVSTAR|GPS|GLONASS|GALILEO|BEIDOU)/.test(n)) return 'Navigation';
  if (/(ISS|TIANGONG|CSS)/.test(n)) return 'Crewed station';
  if (/(R\/B|CZ-|SL-\d|ATLAS|DELTA \d|AGENA|CENTAUR)/.test(n)) return 'Rocket body';
  return 'Surveillance';
}

function buildSatRecords(tleText: string): SatRecord[] {
  const lines = tleText
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.length > 0);
  const records: SatRecord[] = [];
  for (let i = 0; i + 2 < lines.length + 1 && records.length < MAX_RECORDS_PER_GROUP; i += 3) {
    const name = lines[i];
    const l1 = lines[i + 1];
    const l2 = lines[i + 2];
    if (!l1 || !l2 || !l1.startsWith('1 ') || !l2.startsWith('2 ')) continue;
    try {
      const satrec = satellite.twoline2satrec(l1, l2);
      records.push({ name: name.trim(), satrec });
    } catch {
      /* skip malformed TLE */
    }
  }
  return records;
}

async function fetchTleGroup(group: string): Promise<string> {
  const { data } = await axios.get<string>('https://celestrak.org/NORAD/elements/gp.php', {
    params: { GROUP: group, FORMAT: 'tle' },
    responseType: 'text',
    timeout: 8000,
  });
  return String(data);
}

async function ensureSatRecords(): Promise<SatRecord[]> {
  if (satRecordsCache && satRecordsCache.length > 0) return satRecordsCache;
  const text = await fetchTleGroup('visual');
  satRecordsCache = buildSatRecords(text);
  return satRecordsCache;
}

async function ensureDebrisRecords(): Promise<SatRecord[]> {
  // Don't permanently cache a failed fetch — an empty array is truthy, so a
  // transient outage would otherwise wedge this at zero results forever.
  if (debrisRecordsCache && debrisRecordsCache.length > 0) return debrisRecordsCache;
  const groups = await Promise.allSettled(DEBRIS_GROUPS.map(fetchTleGroup));
  const merged: SatRecord[] = [];
  for (const result of groups) {
    if (result.status === 'fulfilled') merged.push(...buildSatRecords(result.value));
  }
  debrisRecordsCache = merged;
  return debrisRecordsCache;
}

interface Geodetic {
  lon: number;
  lat: number;
  alt: number;
}

function propagateGeodetic(satrec: satellite.SatRec, date: Date): Geodetic | null {
  const pv = satellite.propagate(satrec, date);
  if (!pv || !pv.position || typeof pv.position === 'boolean') return null;
  const gmst = satellite.gstime(date);
  const geo = satellite.eciToGeodetic(pv.position, gmst);
  const lon = satellite.degreesLong(geo.longitude);
  const lat = satellite.degreesLat(geo.latitude);
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || !Number.isFinite(geo.height)) return null;
  return { lon, lat, alt: geo.height };
}

/** Fallback parametric orbit for satellites whose TLE fails to propagate. */
function parametricPosition(index: number, timeMs: number): Geodetic {
  const period = 5_600_000 + index * 120_000;
  const phase = ((timeMs % period) / period) * Math.PI * 2 + index;
  const inclination = (52 + (index % 5) * 9) * (Math.PI / 180);
  const lat = Math.asin(Math.sin(inclination) * Math.sin(phase)) * (180 / Math.PI);
  const lon = (((phase * 1.4 + index * 0.7) * (180 / Math.PI) + 540) % 360) - 180;
  return { lon, lat, alt: 500 + (index % 7) * 60 };
}

/** `forcedPurpose` overrides name-based classification — every record in the
 * debris catalogs is debris, regardless of whether its TLE name contains "DEB". */
function buildSatellitePayload(records: SatRecord[], idPrefix: string, forcedPurpose?: string): LiveSatellite[] {
  const now = new Date();
  const ahead = new Date(now.getTime() + 1000);
  const satellites: LiveSatellite[] = [];

  records.forEach(({ name, satrec }, index) => {
    let pos = propagateGeodetic(satrec, now);
    let velocityHint: Geodetic | null = null;
    if (pos) {
      velocityHint = propagateGeodetic(satrec, ahead);
    } else {
      pos = parametricPosition(index, now.getTime());
    }

    let heading = 0;
    let speed = 7100;
    if (velocityHint) {
      const dLat = velocityHint.lat - pos.lat;
      const dLon = velocityHint.lon - pos.lon;
      heading = ((Math.atan2(dLon, dLat) * 180) / Math.PI + 360) % 360;
      speed = Math.min(8000, Math.hypot(dLat * 111_320, dLon * 85_000));
    }

    satellites.push({
      id: `${idPrefix}_${index}`,
      name,
      lon: Number(pos.lon.toFixed(3)),
      lat: Number(pos.lat.toFixed(3)),
      alt: Number(pos.alt.toFixed(1)),
      heading: Number(heading.toFixed(0)),
      speed: Number(speed.toFixed(0)),
      purpose: forcedPurpose ?? classifyPurpose(name),
    });
  });

  return satellites;
}

/** Computes satellite/debris positions straight from CelesTrak, no backend involved. */
export async function fetchClientSatellites(mode: SatelliteMode): Promise<LiveSatellite[]> {
  let satellites: LiveSatellite[] = [];
  if (mode === 'satellites' || mode === 'all') {
    satellites = satellites.concat(buildSatellitePayload(await ensureSatRecords(), 'sat'));
  }
  if (mode === 'debris' || mode === 'all') {
    satellites = satellites.concat(buildSatellitePayload(await ensureDebrisRecords(), 'deb', 'Debris'));
  }
  return satellites;
}
