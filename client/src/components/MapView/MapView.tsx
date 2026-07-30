import { useEffect, useRef, useState } from 'react';
import { LayerControls } from '../LayerControls/LayerControls';
import { useLiveData } from '../../hooks/useLiveData';
import { useMapEvents } from '../../hooks/useMapEvents';
import { useMapLayers } from '../../hooks/useMapLayers';
import { applyTheme, createViewer } from '../../services/cesiumService';
import { LayerRenderer } from '../../services/layerService';
import { getMapRuntime, setMapRuntime } from '../../services/mapRuntime';
import { useThemeStore } from '../../store/themeStore';
import { Spinner } from '../UI/Spinner';
import { Tooltip } from '../UI/Tooltip';
import { FeatureInfoCard } from './FeatureInfoCard';
import { MapControls } from './MapControls';
import { MapLegend } from './MapLegend';
import { SatelliteWatchToggle } from './SatelliteWatchToggle';

/** Hosts the Cesium globe, its overlay controls, legend and hover tooltip. */
export function MapView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useMapLayers();
  useLiveData();
  const { tooltip, selected, clearSelection } = useMapEvents();
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    // Read the theme directly so a later switch does not rebuild the viewer.
    const viewer = createViewer(container, useThemeStore.getState().theme);
    const renderer = new LayerRenderer(viewer);
    setMapRuntime({ viewer, renderer });
    setReady(true);

    return () => {
      setMapRuntime(null);
      renderer.destroy();
      viewer.destroy();
    };
  }, []);

  // Swap basemap tiles and scene colours when the theme actually changes
  // (the viewer is already built with the correct basemap on first render).
  const appliedThemeRef = useRef(theme);
  useEffect(() => {
    const runtime = getMapRuntime();
    if (!runtime || runtime.viewer.isDestroyed() || appliedThemeRef.current === theme) return;
    appliedThemeRef.current = theme;
    applyTheme(runtime.viewer, theme);
  }, [theme, ready]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={containerRef} className="h-full w-full" aria-label="World map" role="application" />
      {!ready ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-base">
          <Spinner size={28} label="INITIALIZING GLOBE…" />
        </div>
      ) : null}
      <Tooltip data={tooltip} />
      {selected ? <FeatureInfoCard feature={selected} onClose={clearSelection} /> : null}
      <div className="absolute left-3 top-3 z-40">
        <SatelliteWatchToggle />
      </div>
      <div className="absolute bottom-10 left-3 z-40 flex flex-col items-start gap-2">
        <LayerControls />
        <div className="flex items-end gap-2">
          <MapControls />
          <MapLegend />
        </div>
      </div>
    </div>
  );
}
