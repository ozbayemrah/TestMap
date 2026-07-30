import { selectActiveLayerCount, useMapStore } from '../../store/mapStore';

/** Compact strip showing the live context the assistant can see. */
export function ContextDisplay() {
  const activeLayers = useMapStore(selectActiveLayerCount);
  const stats = useMapStore((s) => s.stats);
  const mode = useMapStore((s) => s.view.mode);

  const chips = [
    `${activeLayers} layers`,
    `${mode}`,
    `✈ ${stats.flights.toLocaleString()}`,
    `🚢 ${stats.ships.toLocaleString()}`,
    `🛰 ${stats.satellites.toLocaleString()}`,
  ];

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-edge px-3 py-1.5">
      <span className="text-[0.75rem] uppercase tracking-widest text-secondary">Context</span>
      {chips.map((chip) => (
        <span key={chip} className="holo-badge rounded-full px-1.5 py-0.5 text-[0.75rem] text-primary/90">
          {chip}
        </span>
      ))}
    </div>
  );
}
