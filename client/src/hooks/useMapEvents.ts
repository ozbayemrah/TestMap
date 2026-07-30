import {
  Cartographic,
  defined,
  Math as CesiumMath,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  type Cartesian2,
  type Cartesian3,
  type Entity,
  type Viewer,
} from 'cesium';
import { useCallback, useEffect, useState } from 'react';
import { LAYER_MAP } from '../data/layerConfig';
import type { SelectedFeature, Severity, TooltipData } from '../types';
import { useMapRuntime } from './useMapLayers';

interface PickedObject {
  id?: Entity | string;
}

function readProperty(entity: Entity, key: string): string | undefined {
  const bag = entity.properties;
  if (!bag) return undefined;
  const value = bag[key];
  if (value === undefined || value === null) return undefined;
  const resolved: unknown = typeof value.getValue === 'function' ? value.getValue() : value;
  return resolved === undefined || resolved === null ? undefined : String(resolved);
}

function pickEntity(viewer: Viewer, position: Cartesian2): Entity | null {
  const picked = viewer.scene.pick(position) as PickedObject | undefined;
  return picked && defined(picked) && picked.id instanceof Object ? (picked.id as Entity) : null;
}

/**
 * Resolves the clicked location to lon/lat degrees. Point entities carry their
 * own position; polygons and lines fall back to where the ray met the globe.
 */
function resolveLonLat(
  viewer: Viewer,
  entity: Entity | null,
  screenPosition: Cartesian2,
): { lon: number; lat: number } | null {
  let cartesian: Cartesian3 | undefined;

  if (entity?.position) {
    cartesian = entity.position.getValue(viewer.clock.currentTime);
  }
  if (!cartesian) {
    cartesian = viewer.scene.pickPosition(screenPosition);
  }
  if (!cartesian) {
    cartesian = viewer.camera.pickEllipsoid(screenPosition, viewer.scene.globe.ellipsoid);
  }
  if (!cartesian) return null;

  const carto = Cartographic.fromCartesian(cartesian);
  if (!carto) return null;
  return {
    lon: CesiumMath.toDegrees(carto.longitude),
    lat: CesiumMath.toDegrees(carto.latitude),
  };
}

export interface MapEvents {
  tooltip: TooltipData | null;
  selected: SelectedFeature | null;
  clearSelection: () => void;
}

/** Hover picking → tooltip; click picking → persistent detail card. */
export function useMapEvents(): MapEvents {
  const runtime = useMapRuntime();
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);
  const [selected, setSelected] = useState<SelectedFeature | null>(null);

  const clearSelection = useCallback(() => setSelected(null), []);

  useEffect(() => {
    if (!runtime || runtime.viewer.isDestroyed()) return undefined;
    const { viewer } = runtime;
    const handler = new ScreenSpaceEventHandler(viewer.scene.canvas);

    handler.setInputAction((movement: ScreenSpaceEventHandler.MotionEvent) => {
      const entity = pickEntity(viewer, movement.endPosition);

      if (entity && entity.properties) {
        setTooltip({
          x: movement.endPosition.x,
          y: movement.endPosition.y,
          title: readProperty(entity, 'name') ?? entity.name ?? 'Unknown',
          subtitle: readProperty(entity, 'country'),
          severity: readProperty(entity, 'severity') as Severity | undefined,
          description: readProperty(entity, 'description'),
        });
        viewer.canvas.style.cursor = 'pointer';
      } else {
        setTooltip(null);
        viewer.canvas.style.cursor = 'default';
      }
    }, ScreenSpaceEventType.MOUSE_MOVE);

    handler.setInputAction((click: ScreenSpaceEventHandler.PositionedEvent) => {
      const entity = pickEntity(viewer, click.position);

      // Clicking empty space dismisses the card.
      if (!entity || !entity.properties) {
        setSelected(null);
        return;
      }

      const coords = resolveLonLat(viewer, entity, click.position);
      if (!coords) return;

      const layerId = readProperty(entity, 'layerId');
      const config = layerId ? LAYER_MAP[layerId] : undefined;
      const lengthRaw = readProperty(entity, 'length_km');

      setSelected({
        id: readProperty(entity, 'id') ?? entity.id,
        name: readProperty(entity, 'name') ?? entity.name ?? 'Unknown',
        layerId,
        layerName: config?.name,
        icon: config?.icon,
        color: config?.color,
        severity: readProperty(entity, 'severity') as Severity | undefined,
        status: readProperty(entity, 'status'),
        country: readProperty(entity, 'country'),
        description: readProperty(entity, 'description'),
        type: readProperty(entity, 'type'),
        lengthKm: lengthRaw ? Number(lengthRaw) : undefined,
        updatedAt: readProperty(entity, 'updatedAt'),
        effectiveFrom: readProperty(entity, 'effectiveFrom'),
        effectiveTo: readProperty(entity, 'effectiveTo'),
        lon: coords.lon,
        lat: coords.lat,
        x: click.position.x,
        y: click.position.y,
      });
      // Hide the hover tooltip so it does not sit on top of the card.
      setTooltip(null);
    }, ScreenSpaceEventType.LEFT_CLICK);

    return () => {
      if (!handler.isDestroyed()) handler.destroy();
    };
  }, [runtime]);

  // Esc closes the detail card.
  useEffect(() => {
    if (!selected) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  return { tooltip, selected, clearSelection };
}
