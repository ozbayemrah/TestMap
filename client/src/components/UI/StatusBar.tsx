import { selectActiveLayerCount, useMapStore } from '../../store/mapStore';
import { formatCount } from '../../utils/helpers';

/** Bottom status strip: active layer count and live object totals. */
export function StatusBar() {
  const activeLayers = useMapStore(selectActiveLayerCount);
  const stats = useMapStore((s) => s.stats);

  const items: Array<{ icon: string; label: string; value: string; accent?: boolean }> = [
    { icon: '🔴', label: 'Active Layers', value: String(activeLayers), accent: true },
    { icon: '🛰', label: 'Satellites', value: formatCount(stats.satellites) },
    { icon: '✈', label: 'Flights', value: formatCount(stats.flights) },
    { icon: '🚢', label: 'Vessels', value: formatCount(stats.ships) },
  ];

  return (
    <footer className="panel relative z-40 flex h-7 shrink-0 items-center gap-5 overflow-x-auto rounded-none border-x-0 border-b-0 px-4 text-[0.8125rem]">
      {items.map((item) => (
        <span key={item.label} className="flex shrink-0 items-center gap-1.5 text-secondary/70">
          <span aria-hidden className="text-[0.75rem]">{item.icon}</span>
          <span className="uppercase tracking-wide">{item.label} :: ::</span>
          <span className={item.accent ? 'font-bold text-accent' : 'font-bold text-primary'}>{item.value}</span>
        </span>
      ))}
      <span className="ml-auto hidden shrink-0 text-secondary/70 sm:inline">
        SPEN // UNCLASSIFIED · TRAINING DATA
      </span>
    </footer>
  );
}
