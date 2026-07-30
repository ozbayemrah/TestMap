import {
  Cartesian2,
  Cartesian3,
  Color,
  CustomDataSource,
  Entity,
  ExtrapolationType,
  HeightReference,
  JulianDate,
  LabelStyle,
  NearFarScalar,
  PolylineArrowMaterialProperty,
  PolylineDashMaterialProperty,
  PolylineGlowMaterialProperty,
  SampledPositionProperty,
  VerticalOrigin,
  type Viewer,
} from 'cesium';
import type { Feature, FeatureCollection, LayerConfig, Severity } from '../types';
import { CLUSTER_MINIMUM_SIZE, CLUSTER_PIXEL_RANGE, SEVERITY_COLORS } from '../utils/constants';
import { SensorConeManager } from './sensorCones';

const SEVERITY_SIZE: Record<Severity, number> = { low: 6, medium: 7, high: 9, critical: 11 };

export interface MovingEntity {
  id: string;
  name: string;
  lon: number;
  lat: number;
  /** Meters above the ellipsoid. */
  alt: number;
  headingDeg: number;
  speedMps: number;
  severity: Severity;
  description: string;
  /** Overrides the layer color for this mover (also tints its sensor cone). */
  coneColor?: string;
  /** Debris doesn't observe anything — skip its sensor cone even in the cone layer. */
  noCone?: boolean;
}

/** Layers whose moving entities get animated ground-facing sensor cones. */
const CONE_LAYER_ID = 'orbitalSurveillance';

/** Predicts a position after dtSec of travel along a heading at a ground speed. */
function predictPosition(lon: number, lat: number, headingDeg: number, speedMps: number, dtSec: number): [number, number] {
  const rad = (headingDeg * Math.PI) / 180;
  const dNorth = speedMps * dtSec * Math.cos(rad);
  const dEast = speedMps * dtSec * Math.sin(rad);
  const dLat = dNorth / 111_320;
  const cosLat = Math.max(0.2, Math.cos((lat * Math.PI) / 180));
  const dLon = dEast / (111_320 * cosLat);
  return [lon + dLon, Math.max(-85, Math.min(85, lat + dLat))];
}

/**
 * Owns one CustomDataSource per layer, renders GeoJSON feature collections,
 * animates live entities with sampled positions, and manages clustering.
 */
export class LayerRenderer {
  private readonly viewer: Viewer;

  private readonly sources = new Map<string, CustomDataSource>();

  private readonly coneManager: SensorConeManager;

  constructor(viewer: Viewer) {
    this.viewer = viewer;
    this.coneManager = new SensorConeManager(viewer);
  }

  /**
   * A hot reload (or StrictMode remount) can destroy the viewer while callers
   * still hold this renderer; every entry point bails out instead of throwing.
   */
  private get alive(): boolean {
    return !this.viewer.isDestroyed();
  }

  private ensureSource(config: LayerConfig): CustomDataSource {
    const existing = this.sources.get(config.id);
    if (existing) return existing;

    const source = new CustomDataSource(config.id);
    this.sources.set(config.id, source);
    void this.viewer.dataSources.add(source);

    // Satellites keep individual dots (one per sensor cone); no clustering.
    if (config.geometry === 'point' && config.id !== CONE_LAYER_ID) {
      this.configureClustering(source, config);
    }
    return source;
  }

  private configureClustering(source: CustomDataSource, config: LayerConfig): void {
    const { clustering } = source;
    clustering.enabled = true;
    clustering.pixelRange = CLUSTER_PIXEL_RANGE;
    clustering.minimumClusterSize = CLUSTER_MINIMUM_SIZE;
    clustering.clusterEvent.addEventListener((_entities, cluster) => {
      cluster.billboard.show = false;
      cluster.point.show = true;
      cluster.point.color = Color.fromCssColorString(config.color).withAlpha(0.85);
      cluster.point.pixelSize = 16;
      cluster.point.outlineColor = Color.fromCssColorString('#0a0a0f');
      cluster.point.outlineWidth = 2;
      cluster.label.show = true;
      cluster.label.text = String(_entities.length);
      cluster.label.font = '12px "IBM Plex Mono", monospace';
      cluster.label.fillColor = Color.fromCssColorString('#0a0a0f');
      cluster.label.style = LabelStyle.FILL;
      cluster.label.verticalOrigin = VerticalOrigin.CENTER;
      cluster.label.pixelOffset = new Cartesian2(0, 0);
    });
  }

  setVisible(id: string, visible: boolean): void {
    if (!this.alive) return;
    const source = this.sources.get(id);
    if (source) source.show = visible;
    if (id === CONE_LAYER_ID) this.coneManager.setVisible(visible);
  }

  /** Renders a full static FeatureCollection, replacing previous entities. */
  renderStatic(config: LayerConfig, collection: FeatureCollection): number {
    if (!this.alive) return 0;
    const source = this.ensureSource(config);
    source.entities.removeAll();
    const layerColor = Color.fromCssColorString(config.color);

    for (const feature of collection.features) {
      switch (feature.geometry.type) {
        case 'Point':
          this.addPoint(source, config, layerColor, feature);
          break;
        case 'LineString':
          this.addLine(source, config, layerColor, feature);
          break;
        case 'Polygon':
          this.addPolygon(source, config, layerColor, feature);
          break;
        default:
          break;
      }
    }
    return collection.features.length;
  }

  private addPoint(source: CustomDataSource, config: LayerConfig, color: Color, feature: Feature): void {
    if (feature.geometry.type !== 'Point') return;
    const [lon, lat] = feature.geometry.coordinates;
    const severity = feature.properties.severity ?? 'medium';

    source.entities.add(
      new Entity({
        id: `${config.id}:${feature.properties.id}`,
        position: Cartesian3.fromDegrees(lon, lat),
        point: {
          pixelSize: SEVERITY_SIZE[severity],
          color,
          outlineColor: Color.fromCssColorString(SEVERITY_COLORS[severity] ?? '#0a0a0f').withAlpha(0.9),
          outlineWidth: severity === 'critical' || severity === 'high' ? 2 : 1,
          heightReference: HeightReference.CLAMP_TO_GROUND,
          scaleByDistance: new NearFarScalar(2.0e6, 1.3, 2.4e7, 0.6),
        },
        properties: { ...feature.properties, layerId: config.id },
      }),
    );
  }

  private addLine(source: CustomDataSource, config: LayerConfig, color: Color, feature: Feature): void {
    if (feature.geometry.type !== 'LineString') return;
    const positions = Cartesian3.fromDegreesArray(feature.geometry.coordinates.flat());
    const status = feature.properties.status ?? 'active';
    const isArrow = config.geometry === 'arrow';

    const material = isArrow
      ? new PolylineArrowMaterialProperty(color.withAlpha(0.9))
      : config.id === 'tradeRoutes'
        ? new PolylineDashMaterialProperty({ color: color.withAlpha(0.8), dashLength: 16 })
        : status !== 'active'
          ? new PolylineDashMaterialProperty({ color: color.withAlpha(0.5), dashLength: 10 })
          : new PolylineGlowMaterialProperty({ color: color.withAlpha(0.85), glowPower: 0.18 });

    source.entities.add(
      new Entity({
        id: `${config.id}:${feature.properties.id}`,
        polyline: {
          positions,
          width: isArrow ? 9 : 2.4,
          material,
          clampToGround: false,
        },
        properties: { ...feature.properties, layerId: config.id },
      }),
    );
  }

  private addPolygon(source: CustomDataSource, config: LayerConfig, color: Color, feature: Feature): void {
    if (feature.geometry.type !== 'Polygon') return;
    const ring = feature.geometry.coordinates[0] ?? [];
    if (ring.length < 3) return;
    const severity = feature.properties.severity ?? 'medium';
    const severityColor = Color.fromCssColorString(SEVERITY_COLORS[severity] ?? config.color);

    source.entities.add(
      new Entity({
        id: `${config.id}:${feature.properties.id}`,
        polygon: {
          hierarchy: Cartesian3.fromDegreesArray(ring.flat()),
          material: color.withAlpha(0.14),
          outline: true,
          outlineColor: severityColor.withAlpha(0.9),
          outlineWidth: 2,
          height: 0,
        },
        properties: { ...feature.properties, layerId: config.id },
      }),
    );
  }

  /**
   * Updates a live point layer of moving entities using sampled positions so
   * Cesium interpolates smoothly between polling intervals.
   */
  updateMoving(config: LayerConfig, movers: MovingEntity[], intervalMs: number): number {
    if (!this.alive) return 0;
    const source = this.ensureSource(config);
    const layerColor = Color.fromCssColorString(config.color);
    const now = JulianDate.now();
    const dtSec = intervalMs / 1000;
    const seen = new Set<string>();
    const coneSats: Array<{ id: string; entity: Entity; color: string }> = [];

    for (const mover of movers) {
      const entityId = `${config.id}:${mover.id}`;
      seen.add(entityId);
      const [predLon, predLat] = predictPosition(mover.lon, mover.lat, mover.headingDeg, mover.speedMps, dtSec);
      const current = Cartesian3.fromDegrees(mover.lon, mover.lat, mover.alt);
      const predicted = Cartesian3.fromDegrees(predLon, predLat, mover.alt);

      let entity = source.entities.getById(entityId);
      if (!entity) {
        const sampled = new SampledPositionProperty();
        sampled.forwardExtrapolationType = ExtrapolationType.HOLD;
        sampled.backwardExtrapolationType = ExtrapolationType.HOLD;
        sampled.addSample(now, current);
        sampled.addSample(JulianDate.addSeconds(now, dtSec, new JulianDate()), predicted);
        entity = source.entities.add(
          new Entity({
            id: entityId,
            position: sampled,
            point: {
              pixelSize: SEVERITY_SIZE[mover.severity],
              color: mover.coneColor ? Color.fromCssColorString(mover.coneColor) : layerColor,
              outlineColor: Color.fromCssColorString(SEVERITY_COLORS[mover.severity] ?? '#0a0a0f').withAlpha(0.9),
              outlineWidth: 1,
              scaleByDistance: new NearFarScalar(2.0e6, 1.4, 2.4e7, 0.55),
            },
            properties: {
              id: mover.id,
              name: mover.name,
              severity: mover.severity,
              description: mover.description,
              layerId: config.id,
            },
          }),
        );
      } else {
        const sampled = entity.position as SampledPositionProperty;
        sampled.addSample(now, current);
        sampled.addSample(JulianDate.addSeconds(now, dtSec, new JulianDate()), predicted);
        if (entity.properties) {
          entity.properties.description = mover.description;
          entity.properties.severity = mover.severity;
        }
      }

      if (config.id === CONE_LAYER_ID && !mover.noCone) {
        coneSats.push({ id: entityId, entity, color: mover.coneColor ?? config.color });
      }
    }

    // Drop entities that disappeared from the feed.
    const stale = source.entities.values.filter((e) => !seen.has(e.id));
    for (const entity of stale) {
      source.entities.remove(entity);
    }

    if (config.id === CONE_LAYER_ID) {
      this.coneManager.sync(coneSats);
    }
    return movers.length;
  }

  /** Replaces a simulated live layer (polygons / points) wholesale. */
  replaceCollection(config: LayerConfig, collection: FeatureCollection): number {
    return this.renderStatic(config, collection);
  }

  destroy(): void {
    this.coneManager.destroy();
    if (this.alive) {
      for (const source of this.sources.values()) {
        this.viewer.dataSources.remove(source, true);
      }
    }
    this.sources.clear();
  }
}
