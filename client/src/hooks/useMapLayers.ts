import { useEffect, useSyncExternalStore } from 'react';
import { LAYERS } from '../data/layerConfig';
import { STATIC_LAYER_DATA } from '../data/staticLayers';
import { getMapRuntime, subscribeMapRuntime } from '../services/mapRuntime';
import { useMapStore } from '../store/mapStore';

/**
 * Subscribes to the map runtime (viewer + renderer) created by MapView.
 * A destroyed viewer (hot reload / StrictMode remount) is reported as null so
 * consumers never touch a torn-down Cesium instance.
 */
export function useMapRuntime() {
  const runtime = useSyncExternalStore(subscribeMapRuntime, getMapRuntime);
  return runtime && !runtime.viewer.isDestroyed() ? runtime : null;
}

/**
 * Renders all static layers once the viewer exists and keeps per-layer
 * visibility in sync with the Zustand store.
 */
export function useMapLayers(): void {
  const runtime = useMapRuntime();
  const layers = useMapStore((s) => s.layers);
  const setLayerFeatureCount = useMapStore((s) => s.setLayerFeatureCount);

  // Initial render of the 19 static layers.
  useEffect(() => {
    if (!runtime || runtime.viewer.isDestroyed()) return;
    const { renderer } = runtime;
    for (const config of LAYERS) {
      const data = STATIC_LAYER_DATA[config.id];
      if (!data) continue;
      const count = renderer.renderStatic(config, data);
      setLayerFeatureCount(config.id, count);
    }
  }, [runtime, setLayerFeatureCount]);

  // Visibility sync (runs on every store change; setVisible is cheap).
  useEffect(() => {
    if (!runtime || runtime.viewer.isDestroyed()) return;
    for (const config of LAYERS) {
      runtime.renderer.setVisible(config.id, layers[config.id].visible);
    }
  }, [runtime, layers]);
}
