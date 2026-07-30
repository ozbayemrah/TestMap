import { useState } from 'react';
import type { LayerConfig } from '../../types';
import { useMapStore } from '../../store/mapStore';

interface LayerToggleProps {
  layer: LayerConfig;
}

/** Single layer switch row with hover description tooltip. */
export function LayerToggle({ layer }: LayerToggleProps) {
  const visible = useMapStore((s) => s.layers[layer.id].visible);
  const featureCount = useMapStore((s) => s.layers[layer.id].featureCount);
  const toggleLayer = useMapStore((s) => s.toggleLayer);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        role="switch"
        aria-checked={visible}
        aria-label={`Toggle ${layer.name}`}
        onClick={() => toggleLayer(layer.id)}
        className={`group flex h-8 w-full items-center gap-2 px-2 text-left transition-colors ${
          visible ? 'text-primary' : 'text-secondary hover:text-primary'
        }`}
      >
        <span
          className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center border transition-all ${
            visible ? 'border-accent bg-accent/20' : 'border-edge bg-transparent'
          }`}
        >
          {visible ? <span className="h-1.5 w-1.5 bg-accent" /> : null}
        </span>
        <span className="w-4 text-center text-xs" aria-hidden>
          {layer.icon}
        </span>
        <span className="flex-1 truncate text-xs">{layer.name}</span>
        {layer.liveIntervalMs ? (
          <span className={`h-1.5 w-1.5 rounded-full ${visible ? 'animate-pulse-dot bg-sev-high' : 'bg-edge'}`} title="Live layer" />
        ) : null}
        <span className="h-2 w-2 rounded-full" style={{ background: layer.color, opacity: visible ? 1 : 0.35 }} />
      </button>

      {hovered ? (
        <div className="panel absolute left-full top-0 z-50 ml-2 min-w-[440px] px-3 py-2">
          <p className="panel-title text-[0.875rem] text-primary">{layer.name}</p>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-secondary">{layer.description}</p>
          {visible && featureCount > 0 ? (
            <p className="mt-1 text-[0.8125rem] text-accent">{featureCount} tracked objects</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
