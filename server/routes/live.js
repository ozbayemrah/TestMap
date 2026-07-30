const express = require('express');
const axios = require('axios');
const satellite = require('satellite.js');
const { EMBEDDED_TLES } = require('../data/tles');

const router = express.Router();

/* ================================ FLIGHTS ================================ */

const FLIGHTS_CACHE_MS = 14_000;
const MAX_FLIGHTS = 350;
const MILITARY_PREFIXES = ['RCH', 'DUKE', 'POLO', 'FORTE', 'JAKE', 'NATO', 'LAGR', 'HAWK', 'VADER', 'RRR', 'CFC', 'PLF'];

let flightsCache = { data: null, fetchedAt: 0 };
let simulatedFleet = null;
let fleetUpdatedAt = 0;

function isMilitaryCallsign(callsign) {
  const cs = String(callsign || '').trim().toUpperCase();
  return MILITARY_PREFIXES.some((p) => cs.startsWith(p));
}

/** Persistent simulated fleet that keeps moving between polls. */
function buildSimulatedFleet() {
  const fleet = [];
  for (let i = 0; i < 220; i += 1) {
    const military = i % 8 === 0;
    const prefix = military
      ? MILITARY_PREFIXES[i % MILITARY_PREFIXES.length]
      : ['UAL', 'DAL', 'BAW', 'AFR', 'DLH', 'UAE', 'QTR', 'SIA', 'ANA', 'QFA'][i % 10];
    fleet.push({
      id: `sim_${i}`,
      callsign: `${prefix}${100 + i}`,
      lon: -180 + Math.random() * 360,
      // Concentrate traffic in inhabited latitudes.
      lat: -55 + Math.random() * 115,
      altitude: military ? 6000 + Math.random() * 9000 : 8000 + Math.random() * 4000,
      heading: Math.random() * 360,
      speed: military ? 180 + Math.random() * 120 : 210 + Math.random() * 40, // m/s
      military,
      origin: 'SIM',
    });
  }
  return fleet;
}

function advanceFleet(fleet, dtSec) {
  for (const f of fleet) {
    const rad = (f.heading * Math.PI) / 180;
    const dNorth = (f.speed * dtSec * Math.cos(rad)) / 111_320;
    const cosLat = Math.max(0.2, Math.cos((f.lat * Math.PI) / 180));
    const dEast = (f.speed * dtSec * Math.sin(rad)) / (111_320 * cosLat);
    f.lat += dNorth;
    f.lon += dEast;
    if (f.lat > 72 || f.lat < -60) {
      f.heading = (f.heading + 180) % 360;
      f.lat = Math.max(-60, Math.min(72, f.lat));
    }
    if (f.lon > 180) f.lon -= 360;
    if (f.lon < -180) f.lon += 360;
    // Occasional gentle course change.
    if (Math.random() < 0.05) f.heading = (f.heading + (Math.random() - 0.5) * 20 + 360) % 360;
  }
}

function getSimulatedFlights() {
  const now = Date.now();
  if (!simulatedFleet) {
    simulatedFleet = buildSimulatedFleet();
    fleetUpdatedAt = now;
  } else {
    advanceFleet(simulatedFleet, (now - fleetUpdatedAt) / 1000);
    fleetUpdatedAt = now;
  }
  return simulatedFleet;
}

async function fetchOpenSky() {
  const base = process.env.OPENSKY_API_URL || 'https://opensky-network.org/api';
  const { data } = await axios.get(`${base}/states/all`, { timeout: 9000 });
  if (!data || !Array.isArray(data.states)) return null;

  const flights = [];
  for (const s of data.states) {
    const [icao24, callsign, originCountry, , , lon, lat, baroAlt, onGround, velocity, track] = s;
    if (onGround || lon === null || lat === null) continue;
    flights.push({
      id: icao24,
      callsign: String(callsign || icao24).trim(),
      lon,
      lat,
      altitude: baroAlt || 10_000,
      heading: track || 0,
      speed: velocity || 220,
      military: isMilitaryCallsign(callsign),
      origin: originCountry,
    });
    if (flights.length >= MAX_FLIGHTS) break;
  }
  return flights.length > 0 ? flights : null;
}

// GET /api/layers/live/flights
router.get('/flights', async (_req, res) => {
  try {
    if (flightsCache.data && Date.now() - flightsCache.fetchedAt < FLIGHTS_CACHE_MS) {
      res.json(flightsCache.data);
      return;
    }
    let flights = null;
    let source = 'simulated';
    try {
      flights = await fetchOpenSky();
      if (flights) source = 'opensky';
    } catch (err) {
      console.warn('[live] OpenSky unavailable, using simulated flights:', err.message);
    }
    if (!flights) flights = getSimulatedFlights();

    const payload = { flights, source, timestamp: new Date().toISOString() };
    flightsCache = { data: payload, fetchedAt: Date.now() };
    res.json(payload);
  } catch (err) {
    console.error('[live] flights error:', err);
    res.status(500).json({ status: 'error', error: 'Failed to load flight data.' });
  }
});

/* ================================= SHIPS ================================= */

/* Waypoint corridors keep simulated vessels in open water. */
const SEA_ROUTES = [
  [[121.8, 30.5], [122.5, 25.0], [114.5, 20.0], [109.0, 12.0], [104.5, 5.0], [100.7, 2.8], [97.0, 5.5], [90.0, 8.0], [80.5, 5.5], [73.0, 8.0], [60.0, 14.0], [51.0, 13.5], [43.4, 12.6], [38.5, 19.0], [33.9, 27.5], [32.35, 30.2]],
  [[-5.9, 35.9], [-10.0, 38.0], [-12.0, 44.0], [-8.0, 48.5], [-4.0, 49.5], [1.4, 50.9], [3.5, 52.0]],
  [[-74.0, 40.2], [-65.0, 41.5], [-45.0, 44.0], [-25.0, 47.0], [-10.0, 48.5], [-5.0, 48.8]],
  [[-118.3, 33.6], [-125.0, 35.0], [-140.0, 33.0], [-160.0, 30.0], [-180.0, 28.0], [160.0, 27.0], [145.0, 30.0], [140.2, 34.5]],
  [[18.4, -34.3], [25.0, -35.5], [40.0, -30.0], [55.0, -20.0], [65.0, -10.0], [73.0, 5.0], [80.3, 5.8]],
  [[-79.9, 9.3], [-82.0, 12.0], [-85.0, 15.0], [-90.0, 20.0], [-94.0, 25.0], [-95.0, 28.5]],
  [[151.3, -34.0], [155.0, -28.0], [152.0, -18.0], [147.0, -10.0], [130.0, -5.0], [120.0, -2.0], [114.0, 4.0], [110.0, 10.0], [114.0, 20.0], [117.8, 38.5]],
  [[29.0, 41.2], [28.0, 43.0], [31.0, 44.5], [36.5, 45.0]],
];

const SHIP_TYPES = ['Container Ship', 'Crude Oil Tanker', 'LNG Carrier', 'Bulk Carrier', 'Vehicle Carrier', 'Naval Vessel'];
const SHIP_NAMES = ['EVER APEX', 'MSC AURORA', 'MAERSK EDINBURGH', 'CMA CGM JADE', 'COSCO PACIFIC', 'NORDIC STAR', 'GULF PIONEER', 'ATLANTIC HERON', 'PACIFIC MERIDIAN', 'BALTIC SENTINEL', 'CAPE TRIUMPH', 'HORIZON TRADER'];

let shipFleet = null;
let shipsUpdatedAt = 0;

function buildShipFleet() {
  const fleet = [];
  let mmsi = 210_000_000;
  for (let i = 0; i < 110; i += 1) {
    const routeIdx = i % SEA_ROUTES.length;
    const route = SEA_ROUTES[routeIdx];
    fleet.push({
      mmsi: (mmsi += 137),
      name: `${SHIP_NAMES[i % SHIP_NAMES.length]} ${Math.floor(i / SHIP_NAMES.length) + 1}`,
      shipType: SHIP_TYPES[i % SHIP_TYPES.length],
      routeIdx,
      seg: Math.floor(Math.random() * (route.length - 1)),
      t: Math.random(),
      direction: Math.random() > 0.5 ? 1 : -1,
      speedKts: 10 + Math.random() * 12,
    });
  }
  return fleet;
}

function shipPosition(ship) {
  const route = SEA_ROUTES[ship.routeIdx];
  const a = route[ship.seg];
  const b = route[ship.seg + 1];
  const lon = a[0] + (b[0] - a[0]) * ship.t;
  const lat = a[1] + (b[1] - a[1]) * ship.t;
  const heading = (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;
  return { lon, lat, heading: (heading * ship.direction + 360) % 360 };
}

function advanceShips(fleet, dtSec) {
  for (const ship of fleet) {
    const route = SEA_ROUTES[ship.routeIdx];
    const a = route[ship.seg];
    const b = route[ship.seg + 1];
    const segLengthKm = Math.hypot((b[0] - a[0]) * 85, (b[1] - a[1]) * 111);
    const travelKm = (ship.speedKts * 1.852 * dtSec) / 3600;
    ship.t += (ship.direction * travelKm) / Math.max(segLengthKm, 1);
    while (ship.t > 1 || ship.t < 0) {
      if (ship.t > 1) {
        ship.seg += 1;
        if (ship.seg >= route.length - 1) {
          ship.seg = route.length - 2;
          ship.direction = -1;
        }
        ship.t -= 1;
      } else {
        ship.seg -= 1;
        if (ship.seg < 0) {
          ship.seg = 0;
          ship.direction = 1;
        }
        ship.t += 1;
      }
    }
  }
}

// GET /api/layers/live/ships
router.get('/ships', (_req, res) => {
  try {
    const now = Date.now();
    if (!shipFleet) {
      shipFleet = buildShipFleet();
    } else {
      advanceShips(shipFleet, (now - shipsUpdatedAt) / 1000);
    }
    shipsUpdatedAt = now;

    const positions = shipFleet.map((ship) => {
      const { lon, lat, heading } = shipPosition(ship);
      return {
        mmsi: ship.mmsi,
        name: ship.name,
        lon: Number(lon.toFixed(4)),
        lat: Number(lat.toFixed(4)),
        speed: Number(ship.speedKts.toFixed(1)),
        heading: Number(heading.toFixed(0)),
        shipType: ship.shipType,
      };
    });

    res.json({ positions, source: 'simulated-ais', timestamp: new Date().toISOString() });
  } catch (err) {
    console.error('[live] ships error:', err);
    res.status(500).json({ status: 'error', error: 'Failed to load ship data.' });
  }
});

/* =============================== SATELLITES =============================== */

let satRecords = null;
let debrisRecords = null;

/** CelesTrak's free, keyless catalogs of tracked debris from known breakup events. */
const DEBRIS_GROUPS = ['fengyun-1c-debris', 'iridium-33-debris', 'cosmos-2251-debris'];

function classifyPurpose(name) {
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

function buildSatRecords(tleText) {
  const lines = tleText.split('\n').map((l) => l.trimEnd()).filter((l) => l.length > 0);
  const records = [];
  for (let i = 0; i + 2 < lines.length + 1 && records.length < 60; i += 3) {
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

async function ensureSatRecords() {
  if (satRecords) return satRecords;
  try {
    const { data } = await axios.get(
      'https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=tle',
      { timeout: 8000, responseType: 'text' },
    );
    const records = buildSatRecords(String(data));
    if (records.length >= 5) {
      console.log(`[live] Loaded ${records.length} fresh TLEs from CelesTrak.`);
      satRecords = records;
      return satRecords;
    }
  } catch (err) {
    console.warn('[live] CelesTrak unavailable, using embedded TLEs:', err.message);
  }
  satRecords = buildSatRecords(EMBEDDED_TLES);
  return satRecords;
}

/** Fetches and merges CelesTrak's tracked-debris-event catalogs (best-effort, no fallback). */
async function ensureDebrisRecords() {
  // Don't permanently cache a failed fetch — an empty array is truthy, so a
  // transient outage would otherwise wedge this at zero results forever.
  if (debrisRecords && debrisRecords.length > 0) return debrisRecords;
  const merged = [];
  for (const group of DEBRIS_GROUPS) {
    try {
      const { data } = await axios.get(
        `https://celestrak.org/NORAD/elements/gp.php?GROUP=${group}&FORMAT=tle`,
        { timeout: 8000, responseType: 'text' },
      );
      merged.push(...buildSatRecords(String(data)));
    } catch (err) {
      console.warn(`[live] CelesTrak debris group "${group}" unavailable:`, err.message);
    }
  }
  console.log(`[live] Loaded ${merged.length} tracked debris objects from CelesTrak.`);
  debrisRecords = merged;
  return debrisRecords;
}

function propagateGeodetic(satrec, date) {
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
function parametricPosition(index, timeMs) {
  const period = 5_600_000 + index * 120_000; // ~93+ min orbits
  const phase = ((timeMs % period) / period) * Math.PI * 2 + index;
  const inclination = (52 + (index % 5) * 9) * (Math.PI / 180);
  const lat = Math.asin(Math.sin(inclination) * Math.sin(phase)) * (180 / Math.PI);
  const lon = ((phase * 1.4 + index * 0.7) * (180 / Math.PI) + 540) % 360 - 180;
  return { lon, lat, alt: 500 + (index % 7) * 60 };
}

/**
 * Propagates a set of TLE records to current positions, in the shared
 * satellite payload shape. `forcedPurpose`, when given, overrides name-based
 * classification — used for the debris catalogs, since every object in them
 * is debris regardless of whether its own TLE name happens to contain "DEB".
 */
function buildSatellitePayload(records, idPrefix, forcedPurpose) {
  const now = new Date();
  const ahead = new Date(now.getTime() + 1000);
  const satellites = [];

  records.forEach(({ name, satrec }, index) => {
    let pos = propagateGeodetic(satrec, now);
    let velocityHint = null;
    if (pos) {
      const next = propagateGeodetic(satrec, ahead);
      if (next) velocityHint = next;
    } else {
      pos = parametricPosition(index, now.getTime());
    }

    let heading = 0;
    let speed = 7100; // typical LEO ground-track speed, m/s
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

// GET /api/layers/live/satellites?mode=satellites|debris|all
router.get('/satellites', async (req, res) => {
  try {
    const mode = ['satellites', 'debris', 'all'].includes(req.query.mode) ? req.query.mode : 'satellites';

    let satellites = [];
    if (mode === 'satellites' || mode === 'all') {
      satellites = satellites.concat(buildSatellitePayload(await ensureSatRecords(), 'sat'));
    }
    if (mode === 'debris' || mode === 'all') {
      satellites = satellites.concat(buildSatellitePayload(await ensureDebrisRecords(), 'deb', 'Debris'));
    }

    res.json({ satellites, source: 'tle-propagation', mode, timestamp: new Date().toISOString() });
  } catch (err) {
    console.error('[live] satellites error:', err);
    res.status(500).json({ status: 'error', error: 'Failed to compute satellite positions.' });
  }
});

module.exports = router;
