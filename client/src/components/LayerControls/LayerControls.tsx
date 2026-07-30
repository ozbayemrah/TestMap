import { LAYER_CATEGORIES, LAYERS } from '../../data/layerConfig';
import { selectActiveLayerCount, useMapStore } from '../../store/mapStore';
import { CategoryGroup } from './CategoryGroup';

/** Left panel: all 26 layer toggles grouped into 5 collapsible categories. */
export function LayerControls() {
  const open = useMapStore((s) => s.ui.layerPanelOpen);
  const setLayerPanelOpen = useMapStore((s) => s.setLayerPanelOpen);
  const toggleAllLayers = useMapStore((s) => s.toggleAllLayers);
  const activeCount = useMapStore(selectActiveLayerCount);
  const allOn = activeCount === LAYERS.length;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setLayerPanelOpen(true)}
        aria-label="Open layer controls"
        className="flex h-9 items-center gap-1.5 border border-edge bg-card/90 px-3 text-sm text-secondary shadow-panel transition-colors hover:border-accent hover:text-accent"
      >
        ▲ LAYERS <span className="text-accent">{activeCount}</span>
      </button>
    );
  }

  return (
    <aside
      aria-label="Layer controls"
      className="panel z-30 flex max-h-[50vh] w-[clamp(17.5rem,18vw,22.5rem)] flex-col
                 max-lg:w-auto"
    >
      <header className="tac-header-bar flex items-center justify-between px-3 py-2.5">
        <div className="flex items-center gap-2">
          <h2 className="panel-title text-sm text-accent-contrast">Layer Controls</h2>
          <span className="border border-accent-contrast/40 px-1.5 text-[0.8125rem] text-accent-contrast/80" aria-label={`${activeCount} active layers`}>
            {activeCount}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => toggleAllLayers(!allOn)}
            className="border border-accent-contrast/40 px-2 py-0.5 text-[0.8125rem] text-accent-contrast/70 transition-colors hover:border-accent-contrast hover:text-accent-contrast"
          >
            {allOn ? 'NONE' : 'ALL'}
          </button>
          <button
            type="button"
            onClick={() => setLayerPanelOpen(false)}
            aria-label="Collapse layer panel"
            className="px-1.5 text-accent-contrast/70 transition-colors hover:text-accent-contrast"
          >
            ▼
          </button>
        </div>
      </header>

      <div className="scroll-thin flex-1 overflow-y-auto px-1 py-1">
        {LAYER_CATEGORIES.map((category) => (
          <CategoryGroup
            key={category.id}
            category={category}
            layers={LAYERS.filter((l) => l.category === category.id)}
          />
        ))}
      </div>

      <footer className="border-t border-edge px-3 py-1.5 text-[0.8125rem] text-secondary">
        Press <kbd className="text-accent">L</kbd> to toggle · <kbd className="text-accent">1–9</kbd> quick layers
      </footer>
    </aside>
  );
}
