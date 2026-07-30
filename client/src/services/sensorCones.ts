import {
  Cartesian3,
  Cartographic,
  Color,
  ColorGeometryInstanceAttribute,
  CylinderGeometry,
  CylinderOutlineGeometry,
  GeometryInstance,
  Matrix4,
  PerInstanceColorAppearance,
  Primitive,
  SceneMode,
  Transforms,
  type Entity,
  type Viewer,
} from 'cesium';

/** Cone + point colors per satellite mission type (SPEN palette). */
export const PURPOSE_COLORS: Record<string, string> = {
  Reconnaissance: '#ff0055',
  Communications: '#00d4ff',
  'Earth observation': '#00ff87',
  Navigation: '#7b2ffc',
  'Crewed station': '#feca57',
  Surveillance: '#ff6b81',
  Debris: '#576574',
};

const FALLBACK_PALETTE = ['#ff0055', '#00ff87', '#54a0ff', '#ff6b81', '#7b2ffc', '#00d4ff'];

/** Stable per-satellite color for objects without a recognized mission type. */
export function coneColorFor(purpose: string, id: string): string {
  const mapped = PURPOSE_COLORS[purpose];
  if (mapped) return mapped;
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return FALLBACK_PALETTE[hash % FALLBACK_PALETTE.length];
}

/** Cones are only drawn for LEO objects; MEO/GEO would dwarf the globe. */
const CONE_MAX_ALTITUDE_M = 3_000_000;
/** Ground-footprint radius as a fraction of cone height (flare angle). */
const CONE_RADIUS_RATIO = 0.35;
const CONE_SLICES = 24;
const CONE_VERTICAL_LINES = 6;
const FILL_ALPHA = 0.12;
const OUTLINE_ALPHA = 0.4;

interface ConePair {
  fill: Primitive;
  outline: Primitive;
  entity: Entity;
  matrix: Matrix4;
}

/**
 * Renders an animated surveillance cone under each satellite: apex on the
 * ground, flaring up to the satellite's live position.
 *
 * Each cone is a unit-sized primitive built once; every frame only its
 * modelMatrix is recomputed from the satellite's interpolated position, so the
 * cones sweep smoothly with the entities at negligible per-frame cost (no
 * geometry rebuilds).
 */
export class SensorConeManager {
  private readonly viewer: Viewer;

  private readonly cones = new Map<string, ConePair>();

  private readonly removeListener: () => void;

  private visible = true;

  private readonly scratchCartesian = new Cartesian3();

  private readonly scratchCartographic = new Cartographic();

  private readonly scratchGround = new Cartesian3();

  private readonly scratchOffset = new Cartesian3();

  constructor(viewer: Viewer) {
    this.viewer = viewer;
    this.removeListener = viewer.scene.preUpdate.addEventListener(() => this.updateMatrices());
  }

  private static buildPrimitives(cssColor: string): { fill: Primitive; outline: Primitive } {
    const color = Color.fromCssColorString(cssColor);

    const fill = new Primitive({
      geometryInstances: new GeometryInstance({
        // Inverted sensor cone: apex at the satellite (top), footprint on the ground.
        geometry: new CylinderGeometry({
          length: 1,
          topRadius: 0,
          bottomRadius: CONE_RADIUS_RATIO,
          slices: CONE_SLICES,
          vertexFormat: PerInstanceColorAppearance.FLAT_VERTEX_FORMAT,
        }),
        attributes: { color: ColorGeometryInstanceAttribute.fromColor(color.withAlpha(FILL_ALPHA)) },
      }),
      appearance: new PerInstanceColorAppearance({ flat: true, translucent: true, closed: false }),
      asynchronous: false,
      allowPicking: false,
    });

    const outline = new Primitive({
      geometryInstances: new GeometryInstance({
        geometry: new CylinderOutlineGeometry({
          length: 1,
          topRadius: 0,
          bottomRadius: CONE_RADIUS_RATIO,
          slices: CONE_SLICES,
          numberOfVerticalLines: CONE_VERTICAL_LINES,
        }),
        attributes: { color: ColorGeometryInstanceAttribute.fromColor(color.withAlpha(OUTLINE_ALPHA)) },
      }),
      appearance: new PerInstanceColorAppearance({ flat: true, translucent: true }),
      asynchronous: false,
      allowPicking: false,
    });

    return { fill, outline };
  }

  /** Creates/removes cone primitives so they mirror the current satellite set. */
  sync(satellites: Array<{ id: string; entity: Entity; color: string }>): void {
    if (this.viewer.isDestroyed()) return;
    const seen = new Set<string>();
    for (const sat of satellites) {
      seen.add(sat.id);
      if (this.cones.has(sat.id)) continue;

      const { fill, outline } = SensorConeManager.buildPrimitives(sat.color);
      const matrix = Matrix4.clone(Matrix4.IDENTITY, new Matrix4());
      fill.modelMatrix = matrix;
      outline.modelMatrix = matrix;
      fill.show = false;
      outline.show = false;
      this.viewer.scene.primitives.add(fill);
      this.viewer.scene.primitives.add(outline);
      this.cones.set(sat.id, { fill, outline, entity: sat.entity, matrix });
    }

    for (const [id, pair] of this.cones) {
      if (seen.has(id)) continue;
      this.viewer.scene.primitives.remove(pair.fill);
      this.viewer.scene.primitives.remove(pair.outline);
      this.cones.delete(id);
    }
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    if (!visible) {
      for (const pair of this.cones.values()) {
        pair.fill.show = false;
        pair.outline.show = false;
      }
    }
  }

  /** Per-frame: place each unit cone between the ground and its satellite. */
  private updateMatrices(): void {
    if (this.cones.size === 0 || this.viewer.isDestroyed()) return;
    // Primitive.modelMatrix is only supported in 3D mode.
    const is3D = this.viewer.scene.mode === SceneMode.SCENE3D;
    const time = this.viewer.clock.currentTime;

    for (const pair of this.cones.values()) {
      const position = pair.entity.position?.getValue(time, this.scratchCartesian);
      let show = this.visible && is3D && position !== undefined;

      if (position) {
        const carto = Cartographic.fromCartesian(position, undefined, this.scratchCartographic);
        const height = carto.height;
        if (!Number.isFinite(height) || height <= 0 || height > CONE_MAX_ALTITUDE_M) {
          show = false;
        } else {
          const ground = Cartesian3.fromRadians(carto.longitude, carto.latitude, 0, undefined, this.scratchGround);
          Transforms.eastNorthUpToFixedFrame(ground, undefined, pair.matrix);
          Matrix4.multiplyByTranslation(
            pair.matrix,
            Cartesian3.fromElements(0, 0, height / 2, this.scratchOffset),
            pair.matrix,
          );
          Matrix4.multiplyByUniformScale(pair.matrix, height, pair.matrix);
        }
      }

      pair.fill.show = show;
      pair.outline.show = show;
    }
  }

  destroy(): void {
    this.removeListener();
    if (!this.viewer.isDestroyed()) {
      for (const pair of this.cones.values()) {
        this.viewer.scene.primitives.remove(pair.fill);
        this.viewer.scene.primitives.remove(pair.outline);
      }
    }
    this.cones.clear();
  }
}
