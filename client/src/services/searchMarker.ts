import {
  Cartesian2,
  Cartesian3,
  Color,
  CustomDataSource,
  Entity,
  HeightReference,
  LabelStyle,
  VerticalOrigin,
  type Viewer,
} from 'cesium';

const SOURCE_NAME = '__searchMarker';

/** Reads the live theme accent so the pin matches the active palette. */
function markerColors(): { fill: Color; halo: Color } {
  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--c-accent').trim();
  const base = styles.getPropertyValue('--c-base').trim();
  return {
    fill: Color.fromCssColorString(accent ? `rgb(${accent})` : '#00d4ff'),
    halo: Color.fromCssColorString(base ? `rgb(${base})` : '#05061a'),
  };
}

function ensureSource(viewer: Viewer): CustomDataSource {
  const existing = viewer.dataSources.getByName(SOURCE_NAME);
  if (existing.length > 0) return existing[0] as CustomDataSource;
  const source = new CustomDataSource(SOURCE_NAME);
  void viewer.dataSources.add(source);
  return source;
}

/**
 * Drops a single labelled pin at the searched location, replacing any previous
 * one. Rendered above the layer entities so it stays readable in dense areas.
 */
export function setSearchMarker(viewer: Viewer, lon: number, lat: number, label: string): void {
  const source = ensureSource(viewer);
  source.entities.removeAll();

  const { fill: color, halo } = markerColors();
  source.entities.add(
    new Entity({
      id: 'search-marker',
      position: Cartesian3.fromDegrees(lon, lat),
      // Properties make the pin clickable for the feature detail card.
      properties: {
        id: 'search-marker',
        name: label,
        description: 'Search result — click Satellite View for imagery.',
      },
      point: {
        pixelSize: 13,
        color: color.withAlpha(0.25),
        outlineColor: color,
        outlineWidth: 2.5,
        heightReference: HeightReference.CLAMP_TO_GROUND,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
      label: {
        text: label,
        font: '600 12px "IBM Plex Mono", monospace',
        fillColor: color,
        outlineColor: halo,
        outlineWidth: 3,
        style: LabelStyle.FILL_AND_OUTLINE,
        verticalOrigin: VerticalOrigin.BOTTOM,
        pixelOffset: new Cartesian2(0, -16),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
    }),
  );
}

export function clearSearchMarker(viewer: Viewer): void {
  const existing = viewer.dataSources.getByName(SOURCE_NAME);
  if (existing.length > 0) (existing[0] as CustomDataSource).entities.removeAll();
}
