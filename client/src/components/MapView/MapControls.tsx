import { useMapRuntime } from '../../hooks/useMapLayers';
import { resetView, setSceneMode, zoomBy } from '../../services/cesiumService';
import { useMapStore } from '../../store/mapStore';

const BUTTON_CLASS =
  'flex h-9 w-9 items-center justify-center border border-edge bg-card/90 text-sm text-secondary ' +
  'transition-colors hover:border-accent hover:text-accent';

/** 2D/3D toggle, zoom and reset controls — bottom-left Cesium overlay. */
export function MapControls() {
  const runtime = useMapRuntime();
  const mode = useMapStore((s) => s.view.mode);
  const setViewMode = useMapStore((s) => s.setViewMode);

  const handleMode = (next: '2D' | '3D') => {
    if (!runtime || next === mode) return;
    setSceneMode(runtime.viewer, next);
    setViewMode(next);
  };

  return (
    <div className="absolute bottom-10 left-3 z-40 flex items-center gap-2">
      <div className="flex overflow-hidden border border-edge shadow-panel" role="group" aria-label="Scene mode">
        {(['2D', '3D'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => handleMode(m)}
            aria-pressed={mode === m}
            className={`h-9 w-11 font-display text-sm font-bold tracking-wider transition-colors ${
              mode === m ? 'bg-accent text-base' : 'bg-card/90 text-secondary hover:text-accent'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="flex overflow-hidden border border-edge shadow-panel">
        <button type="button" aria-label="Zoom in" className={BUTTON_CLASS} onClick={() => runtime && zoomBy(runtime.viewer, 0.4)}>
          +
        </button>
        <button type="button" aria-label="Zoom out" className={BUTTON_CLASS} onClick={() => runtime && zoomBy(runtime.viewer, -0.8)}>
          −
        </button>
        <button type="button" aria-label="Reset view" className={BUTTON_CLASS} onClick={() => runtime && resetView(runtime.viewer)}>
          ⟲
        </button>
      </div>

      {/* North indicator */}
      <div
        className="flex h-9 w-9 items-center justify-center border border-edge bg-card/90 shadow-panel"
        aria-label="North indicator"
        title="North"
      >
        <span className="font-display text-xs font-bold text-accent">N ▲</span>
      </div>
    </div>
  );
}
