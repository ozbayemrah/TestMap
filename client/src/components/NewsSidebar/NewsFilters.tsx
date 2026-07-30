import type { NewsCategory } from '../../types';
import { selectArticleSources, useNewsStore } from '../../store/newsStore';

const CATEGORIES: Array<{ id: NewsCategory; label: string }> = [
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

const ROW_CLASS =
  'flex items-center gap-[12px] px-[16px] py-[12px] text-left text-[24px] uppercase tracking-wider transition-colors';
const BOX_CLASS = 'flex h-[24px] w-[24px] shrink-0 items-center justify-center border';
const DOT_CLASS = 'h-[12px] w-[12px] bg-accent';

/** Source + category filter checklist — a left-hand column next to the article list. */
export function NewsFilters() {
  const sources = useNewsStore(selectArticleSources);
  const disabledSources = useNewsStore((s) => s.disabledSources);
  const toggleSource = useNewsStore((s) => s.toggleSource);
  const category = useNewsStore((s) => s.category);
  const setCategory = useNewsStore((s) => s.setCategory);

  return (
    <div className="scroll-thin flex w-[240px] shrink-0 flex-col overflow-y-auto border-r border-edge py-1">
      <div role="group" aria-label="News sources">
        {sources.map((sourceName) => {
          const checked = !disabledSources.has(sourceName);
          return (
            <button
              key={sourceName}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => toggleSource(sourceName)}
              className={`${ROW_CLASS} ${checked ? 'text-primary' : 'text-secondary hover:text-primary'}`}
            >
              <span className={`${BOX_CLASS} ${checked ? 'border-accent bg-accent/20' : 'border-edge'}`}>
                {checked ? <span className={DOT_CLASS} /> : null}
              </span>
              <span className="truncate">{sourceName}</span>
            </button>
          );
        })}
      </div>

      <div className="my-1 border-t border-edge" />

      <div role="tablist" aria-label="News categories">
        {CATEGORIES.map((filter) => {
          const active = category === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(filter.id)}
              className={`${ROW_CLASS} ${active ? 'text-primary' : 'text-secondary hover:text-primary'}`}
            >
              <span className={`${BOX_CLASS} ${active ? 'border-accent bg-accent/20' : 'border-edge'}`}>
                {active ? <span className={DOT_CLASS} /> : null}
              </span>
              <span className="truncate">{filter.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
