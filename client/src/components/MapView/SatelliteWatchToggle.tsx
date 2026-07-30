import { useMapStore } from '../../store/mapStore';
import type { SatelliteMode } from '../../types';

const MODES: Array<{ id: SatelliteMode; label: string }> = [
  { id: 'satellites', label: 'SATS' },
  { id: 'debris', label: 'DEBRIS' },
  { id: 'all', label: 'ALL' },
  { id: 'none', label: 'NONE' },
];

/** Switches the orbital surveillance layer between live satellites, tracked debris, or both. */
export function SatelliteWatchToggle() {
  const mode = useMapStore((s) => s.satelliteMode);
  const setMode = useMapStore((s) => s.setSatelliteMode);

  return (
    <div className="panel flex items-center gap-2 px-2 py-1.5">
      <span className="panel-title px-1 text-xs text-secondary">🛰 Watch</span>
      <div className="flex overflow-hidden border border-edge" role="group" aria-label="Satellite watch mode">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            aria-pressed={mode === m.id}
            className={`px-2 py-1 text-xs font-bold tracking-wider transition-colors ${
              mode === m.id ? 'bg-accent text-base' : 'bg-card/90 text-secondary hover:text-accent'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}
