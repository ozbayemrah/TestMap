import { useEffect } from 'react';
import { LAYERS } from '../data/layerConfig';
import { useMapStore } from '../store/mapStore';

/**
 * Global shortcuts:
 *   L    — toggle layer panel
 *   N    — toggle news sidebar
 *   1–9  — toggle the first nine layers
 */
export function useKeyboardShortcuts(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const state = useMapStore.getState();
      const key = event.key.toLowerCase();

      if (key === 'l') {
        state.setLayerPanelOpen(!state.ui.layerPanelOpen);
      } else if (key === 'n') {
        state.setSidebarOpen(!state.ui.sidebarOpen);
      } else if (/^[1-9]$/.test(key)) {
        const layer = LAYERS[Number(key) - 1];
        if (layer) state.toggleLayer(layer.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
