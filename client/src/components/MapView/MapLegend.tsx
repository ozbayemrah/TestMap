import { useState } from 'react';
import { LAYERS } from '../../data/layerConfig';
import { useMapStore } from '../../store/mapStore';
import { SEVERITY_COLORS } from '../../utils/constants';

/** Color-coded legend of the currently visible layers — bottom-right overlay. */
export function MapLegend() {
  const layers = useMapStore((s) => s.layers);
  const [open, setOpen] = useState(false);
  const visible = LAYERS.filter((l) => layers[l.id].visible);

  return (
    <div className="absolute bottom-10 right-3 z-40 w-52 max-sm:bottom-24">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="panel flex w-full items-center justify-between px-3 py-1.5 text-left"
      >
        <span className="panel-title text-[0.875rem] text-secondary">Legend</span>
        <span className="text-[0.8125rem] text-accent">{open ? '▾' : '▸'}</span>
      </button>

      {open ? (
        <div className="panel scroll-thin absolute bottom-full right-0 mb-1 max-h-64 w-full overflow-y-auto px-3 py-2">
          {visible.length === 0 ? (
            <p className="text-[0.875rem] text-secondary">No layers active.</p>
          ) : (
            <ul className="space-y-1.5">
              {visible.map((layer) => (
                <li key={layer.id} className="flex items-center gap-2 text-[0.875rem] text-secondary">
                  <span
                    className="h-2.5 w-2.5 shrink-0"
                    style={{
                      background: layer.color,
                      borderRadius: layer.geometry === 'point' ? '9999px' : '2px',
                      boxShadow: `0 0 5px ${layer.color}88`,
                    }}
                  />
                  <span className="truncate">{layer.name}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-2 border-t border-edge pt-2">
            <p className="mb-1 text-[0.8125rem] uppercase tracking-widest text-secondary">Severity</p>
            <div className="flex items-center gap-2">
              {(['low', 'medium', 'high', 'critical'] as const).map((sev) => (
                <span key={sev} className="flex items-center gap-1 text-[0.75rem] uppercase text-secondary">
                  <span className="h-2 w-2 rounded-full" style={{ background: SEVERITY_COLORS[sev] }} />
                  {sev.slice(0, 4)}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
