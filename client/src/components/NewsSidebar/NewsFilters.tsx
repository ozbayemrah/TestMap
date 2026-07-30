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

/** Category filter pills above the news list. */
export function NewsFilters() {
  const category = useNewsStore((s) => s.category);
  const setCategory = useNewsStore((s) => s.setCategory);

  return (
    <div className="flex flex-wrap gap-1 px-3 py-2" role="tablist" aria-label="News categories">
      {FILTERS.map((filter) => {
        const active = category === filter.id;
        return (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setCategory(filter.id)}
            className={`rounded-full border px-2 py-0.5 text-[0.8125rem] uppercase tracking-wider transition-all duration-200 ${
              active
                ? 'border-accent bg-accent/15 text-accent shadow-glow'
                : 'border-edge text-secondary hover:-translate-y-0.5 hover:border-accent/50 hover:text-primary'
            }`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
