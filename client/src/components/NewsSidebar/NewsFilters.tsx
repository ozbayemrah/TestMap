import type { NewsCategory } from '../../types';
import { useNewsStore } from '../../store/newsStore';

const FILTERS: Array<{ id: NewsCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'global', label: '🌍 Global' },
  { id: 'conflicts', label: '⚔ Conflicts' },
  { id: 'politics', label: '🏛 Politics' },
  { id: 'economy', label: '💰 Economy' },
  { id: 'climate', label: '🌡 Climate' },
  { id: 'technology', label: '🚀 Tech' },
  { id: 'security', label: '🛡 Security' },
  { id: 'cyber', label: '📡 Cyber' },
];

/** Category filter checklist — a narrow left-hand column next to the article list. */
export function NewsFilters() {
  const category = useNewsStore((s) => s.category);
  const setCategory = useNewsStore((s) => s.setCategory);

  return (
    <div
      role="tablist"
      aria-label="News categories"
      className="scroll-thin flex w-[150px] shrink-0 flex-col overflow-y-auto border-r border-edge py-1"
    >
      {FILTERS.map((filter) => {
        const active = category === filter.id;
        return (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setCategory(filter.id)}
            className={`flex items-center gap-[6px] px-[8px] py-[6px] text-left text-[12px] uppercase tracking-wider transition-colors ${
              active ? 'text-primary' : 'text-secondary hover:text-primary'
            }`}
          >
            <span
              className={`flex h-[12px] w-[12px] shrink-0 items-center justify-center border ${
                active ? 'border-accent bg-accent/20' : 'border-edge'
              }`}
            >
              {active ? <span className="h-[6px] w-[6px] bg-accent" /> : null}
            </span>
            <span className="truncate">{filter.label}</span>
          </button>
        );
      })}
    </div>
  );
}
