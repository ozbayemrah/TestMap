import { useState } from 'react';
import type { LayerCategory, LayerConfig } from '../../types';
import { useMapStore } from '../../store/mapStore';
import { LayerToggle } from './LayerToggle';

interface CategoryGroupProps {
  category: LayerCategory;
  layers: LayerConfig[];
}

/** Collapsible category section inside the layer panel. */
export function CategoryGroup({ category, layers }: CategoryGroupProps) {
  const [open, setOpen] = useState(true);
  const layerStates = useMapStore((s) => s.layers);
  const activeCount = layers.filter((l) => layerStates[l.id].visible).length;

  return (
    <section className="border-b border-edge/60 pb-1">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-2 py-2 text-left transition-colors hover:text-accent"
      >
        <span className={`text-[0.8125rem] text-accent transition-transform ${open ? 'rotate-90' : ''}`}>▸</span>
        <span className="panel-title flex-1 text-xs text-primary">{category.name}</span>
        <span
          className={`min-w-[26px] border px-1 text-center text-[0.8125rem] ${
            activeCount > 0 ? 'border-accent/60 text-accent' : 'border-edge text-secondary'
          }`}
        >
          {activeCount}/{layers.length}
        </span>
      </button>
      {open ? (
        <div className="animate-slide-in">
          {layers.map((layer) => (
            <LayerToggle key={layer.id} layer={layer} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
