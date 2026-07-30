import type { Viewer } from 'cesium';
import type { LayerRenderer } from './layerService';

export interface MapRuntime {
  viewer: Viewer;
  renderer: LayerRenderer;
}

let runtime: MapRuntime | null = null;
const listeners = new Set<() => void>();

export function setMapRuntime(next: MapRuntime | null): void {
  runtime = next;
  for (const listener of listeners) listener();
}

export function getMapRuntime(): MapRuntime | null {
  return runtime;
}

export function subscribeMapRuntime(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
