/** Parsing of user-typed coordinates — runs locally, no geocoding needed. */

export interface ParsedCoordinate {
  lat: number;
  lon: number;
  label: string;
}

const DECIMAL_PAIR = /^\s*(-?\d+(?:\.\d+)?)\s*[,;/\s]\s*(-?\d+(?:\.\d+)?)\s*$/;

/** "48.85, 2.35" · "48.85 N, 2.35 E" · "40°42'46"N 74°0'21"W" */
const HEMISPHERE_PAIR =
  /^\s*(\d+(?:\.\d+)?)\s*°?\s*(?:(\d+(?:\.\d+)?)\s*['′]\s*(?:(\d+(?:\.\d+)?)\s*["″]\s*)?)?([NSns])\s*[, ]\s*(\d+(?:\.\d+)?)\s*°?\s*(?:(\d+(?:\.\d+)?)\s*['′]\s*(?:(\d+(?:\.\d+)?)\s*["″]\s*)?)?([EWew])\s*$/;

function dmsToDecimal(deg: number, min = 0, sec = 0): number {
  return deg + min / 60 + sec / 3600;
}

function isValid(lat: number, lon: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
}

function format(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}°${ns}, ${Math.abs(lon).toFixed(4)}°${ew}`;
}

/**
 * Recognizes decimal pairs ("48.85, 2.35") and degree/minute/second pairs with
 * hemispheres ("40°42'46\"N 74°0'21\"W"). Returns null when the input is a
 * place name rather than coordinates.
 */
export function parseCoordinates(input: string): ParsedCoordinate | null {
  const text = input.trim();
  if (!text) return null;

  const hemisphere = HEMISPHERE_PAIR.exec(text);
  if (hemisphere) {
    const [, latD, latM, latS, latH, lonD, lonM, lonS, lonH] = hemisphere;
    let lat = dmsToDecimal(Number(latD), Number(latM ?? 0), Number(latS ?? 0));
    let lon = dmsToDecimal(Number(lonD), Number(lonM ?? 0), Number(lonS ?? 0));
    if (latH.toUpperCase() === 'S') lat = -lat;
    if (lonH.toUpperCase() === 'W') lon = -lon;
    return isValid(lat, lon) ? { lat, lon, label: format(lat, lon) } : null;
  }

  const decimal = DECIMAL_PAIR.exec(text);
  if (decimal) {
    const lat = Number(decimal[1]);
    const lon = Number(decimal[2]);
    return isValid(lat, lon) ? { lat, lon, label: format(lat, lon) } : null;
  }

  return null;
}
