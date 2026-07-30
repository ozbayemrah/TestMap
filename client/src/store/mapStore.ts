import { create } from 'zustand';
import { LAYERS } from '../data/layerConfig';
import type { LayerId, SatelliteMode } from '../types';

interface LayerRuntimeState {
  visible: boolean;
  loading: boolean;
  featureCount: number;
}

export interface MapState {
  layers: Record<LayerId, LayerRuntimeState>;
  view: {
    mode: '2D' | '3D';
  };
  ui: {
    sidebarOpen: boolean;
    layerPanelOpen: boolean;
    /** AI assistant panel — shares the right column with the news feed. */
    assistantOpen: boolean;
  };
  stats: {
    flights: number;
    ships: number;
    satellites: number;
  };
  /** Which TLE catalog(s) the orbital surveillance layer renders. */
  satelliteMode: SatelliteMode;
  setSatelliteMode: (mode: SatelliteMode) => void;
  toggleLayer: (id: LayerId) => void;
  setLayerVisible: (id: LayerId, visible: boolean) => void;
  toggleAllLayers: (visible: boolean) => void;
  setLayerLoading: (id: LayerId, loading: boolean) => void;
  setLayerFeatureCount: (id: LayerId, count: number) => void;
  setViewMode: (mode: '2D' | '3D') => void;
  setSidebarOpen: (open: boolean) => void;
  setLayerPanelOpen: (open: boolean) => void;
  setAssistantOpen: (open: boolean) => void;
  setStats: (partial: Partial<MapState['stats']>) => void;
}

const initialLayers = Object.fromEntries(
  LAYERS.map((layer) => [
    layer.id,
    { visible: layer.defaultVisible, loading: false, featureCount: 0 },
  ]),
) as Record<LayerId, LayerRuntimeState>;

const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 1024 : true;

export const useMapStore = create<MapState>((set) => ({
  layers: initialLayers,
  view: { mode: '3D' },
  ui: { sidebarOpen: isDesktop, layerPanelOpen: isDesktop, assistantOpen: false },
  stats: { flights: 0, ships: 0, satellites: 0 },
  satelliteMode: 'satellites',

  toggleLayer: (id) =>
    set((state) => ({
      layers: {
        ...state.layers,
        [id]: { ...state.layers[id], visible: !state.layers[id].visible },
      },
    })),

  setLayerVisible: (id, visible) =>
    set((state) => ({
      layers: { ...state.layers, [id]: { ...state.layers[id], visible } },
    })),

  toggleAllLayers: (visible) =>
    set((state) => ({
      layers: Object.fromEntries(
        Object.entries(state.layers).map(([key, value]) => [key, { ...value, visible }]),
      ) as Record<LayerId, LayerRuntimeState>,
    })),

  setLayerLoading: (id, loading) =>
    set((state) => ({
      layers: { ...state.layers, [id]: { ...state.layers[id], loading } },
    })),

  setLayerFeatureCount: (id, count) =>
    set((state) => ({
      layers: { ...state.layers, [id]: { ...state.layers[id], featureCount: count } },
    })),

  setViewMode: (mode) => set((state) => ({ view: { ...state.view, mode } })),
  setSidebarOpen: (open) => set((state) => ({ ui: { ...state.ui, sidebarOpen: open } })),
  setLayerPanelOpen: (open) => set((state) => ({ ui: { ...state.ui, layerPanelOpen: open } })),
  setAssistantOpen: (open) => set((state) => ({ ui: { ...state.ui, assistantOpen: open } })),
  setStats: (partial) => set((state) => ({ stats: { ...state.stats, ...partial } })),
  setSatelliteMode: (mode) => set({ satelliteMode: mode }),
}));

export const selectActiveLayerCount = (state: MapState): number =>
  Object.values(state.layers).filter((l) => l.visible).length;
