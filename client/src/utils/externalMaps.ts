/** Deep links into external map providers for a coordinate. */

/** Zoom level used when opening a location in Google Maps. */
const DEFAULT_ZOOM = 16;

/**
 * Google Maps satellite imagery centred on the coordinate.
 * The `data=!3m1!1e3` fragment selects the satellite basemap.
 */
export function googleMapsSatelliteUrl(lat: number, lon: number, zoom = DEFAULT_ZOOM): string {
  return `https://www.google.com/maps/@${lat.toFixed(6)},${lon.toFixed(6)},${zoom}z/data=!3m1!1e3`;
}

/** Google Maps with a dropped pin (official Maps URLs API — most stable form). */
export function googleMapsPinUrl(lat: number, lon: number): string {
  const query = encodeURIComponent(`${lat.toFixed(6)},${lon.toFixed(6)}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

/** Google Street View panorama nearest the coordinate. */
export function googleStreetViewUrl(lat: number, lon: number): string {
  const viewpoint = encodeURIComponent(`${lat.toFixed(6)},${lon.toFixed(6)}`);
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${viewpoint}`;
}

/** "8.168°N, 77.712°E" */
export function formatCoordinates(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}°${ns}, ${Math.abs(lon).toFixed(3)}°${ew}`;
}
