import { useNews } from '../../hooks/useNews';
import { useMapStore } from '../../store/mapStore';
import { selectFilteredArticles, useNewsStore } from '../../store/newsStore';
import { timeAgo } from '../../utils/helpers';
import { NewsFilters } from './NewsFilters';
import { NewsItem, NewsItemSkeleton } from './NewsItem';

const TODAY = new Date().toISOString().slice(0, 10);

/** Right sidebar: real-time multi-source headlines with filters and auto-refresh. */
export function NewsSidebar() {
  const open = useMapStore((s) => s.ui.sidebarOpen);
  const setSidebarOpen = useMapStore((s) => s.setSidebarOpen);
  const assistantOpen = useMapStore((s) => s.ui.assistantOpen);
  const setAssistantOpen = useMapStore((s) => s.setAssistantOpen);
  const articles = useNewsStore(selectFilteredArticles);
  const loading = useNewsStore((s) => s.loading);
  const error = useNewsStore((s) => s.error);
  const lastUpdated = useNewsStore((s) => s.lastUpdated);
  const newCount = useNewsStore((s) => s.newCount);
  const clearNewCount = useNewsStore((s) => s.clearNewCount);
  const historicalDate = useNewsStore((s) => s.historicalDate);
  const setHistoricalDate = useNewsStore((s) => s.setHistoricalDate);
  const { refresh } = useNews();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          // The assistant owns the same column — collapse it when news returns.
          setAssistantOpen(false);
          setSidebarOpen(true);
        }}
        aria-label="Open news feed"
        className={`glass-card cyber-card absolute z-30 flex items-center gap-1.5 px-3 py-2 text-xs text-secondary transition-colors hover:text-accent ${
          assistantOpen ? 'right-[28.5rem] top-16 max-lg:hidden' : 'right-3 top-16'
        }`}
      >
        ▼ NEWS
        {newCount > 0 ? (
          <span className="rounded-full bg-cyber-red px-1.5 text-[0.75rem] font-bold text-white">{newCount}</span>
        ) : null}
      </button>
    );
  }

  return (
    <aside
      aria-label="News feed"
      className="glass-card glow-border absolute right-3 top-16 z-30 flex max-h-[calc(100%-10rem)] w-[clamp(21.25rem,22vw,27.5rem)] flex-col
                 max-lg:inset-x-3 max-lg:w-auto"
    >
      <header className="tac-header-bar flex items-center justify-between px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-cyber-red" aria-hidden />
          <h2 className="panel-title text-sm text-accent-contrast">
            {historicalDate ? `As of ${historicalDate}` : 'World News'}
          </h2>
          {newCount > 0 ? (
            <span className="rounded-full bg-cyber-red px-1.5 text-[0.75rem] font-bold text-white">+{newCount}</span>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              clearNewCount();
              void refresh();
            }}
            aria-label="Refresh news"
            className="flex h-9 w-9 shrink-0 flex-col items-center justify-center gap-0.5 border border-accent-contrast/40 text-accent-contrast/70 transition-colors hover:border-accent-contrast hover:text-accent-contrast"
          >
            <span className="text-base leading-none">↻</span>
            <span className="text-[0.8125rem] leading-none">{lastUpdated ? timeAgo(lastUpdated) : '—'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Collapse news feed"
            className="px-1.5 text-accent-contrast/70 transition-colors hover:text-accent-contrast"
          >
            ▲
          </button>
        </div>
      </header>

      <div className="flex items-center gap-2 border-t border-edge px-3 py-1.5 text-[0.8125rem] text-secondary">
        <span className="uppercase tracking-wide text-secondary/70">{historicalDate ? 'Time machine' : 'Live'}</span>
        <input
          type="date"
          value={historicalDate ?? ''}
          max={TODAY}
          onChange={(e) => setHistoricalDate(e.target.value || null)}
          aria-label="View headlines from a specific date"
          className="border border-edge bg-surface-2/60 px-1.5 py-0.5 text-primary"
        />
        {historicalDate ? (
          <button
            type="button"
            onClick={() => setHistoricalDate(null)}
            className="text-accent transition-colors hover:underline"
          >
            ↺ Back to live
          </button>
        ) : null}
      </div>

      <div className="flex flex-1 overflow-hidden border-t border-edge">
        <NewsFilters />

        <div className="scroll-thin flex-1 overflow-y-auto" onScroll={clearNewCount}>
          {error ? (
            <p className="px-3 py-4 text-[0.875rem] leading-relaxed text-sev-high">{error}</p>
          ) : null}
          {loading && articles.length === 0
            ? Array.from({ length: 8 }, (_, i) => <NewsItemSkeleton key={i} />)
            : articles.map((article) => <NewsItem key={article.id} article={article} />)}
          {!loading && !error && articles.length === 0 ? (
            <p className="px-3 py-4 text-[0.875rem] text-secondary">
              {historicalDate
                ? `No archived headlines found for ${historicalDate}.`
                : 'No headlines in this category.'}
            </p>
          ) : null}
        </div>
      </div>

      <footer className="border-t border-edge px-3 py-1.5 text-[0.8125rem] text-secondary">
        {historicalDate ? (
          'Historical headlines · GDELT Project'
        ) : (
          <>
            Auto-refresh 60s · Press <kbd className="text-accent">N</kbd> to toggle
          </>
        )}
      </footer>
    </aside>
  );
}
