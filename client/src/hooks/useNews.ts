import { useCallback, useEffect } from 'react';
import { fetchNews } from '../services/dataService';
import { useNewsStore } from '../store/newsStore';
import { NEWS_REFRESH_MS } from '../utils/constants';

/** Fetches headlines on mount and every 60s (or once, for a historical date); exposes a manual refresh. */
export function useNews(): { refresh: () => Promise<void> } {
  const setArticles = useNewsStore((s) => s.setArticles);
  const setLoading = useNewsStore((s) => s.setLoading);
  const setError = useNewsStore((s) => s.setError);
  const historicalDate = useNewsStore((s) => s.historicalDate);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      // Always fetch the full set; filtering happens client-side so category
      // switches are instant and the new-article counter stays accurate.
      const response = await fetchNews('all', 50, historicalDate ?? undefined);
      setArticles(response.articles, response.source);
    } catch {
      setError(
        historicalDate
          ? 'Historical news source (GDELT) unreachable or the Express server is down.'
          : 'News service unreachable. Start the Express server on port 5000.',
      );
    } finally {
      setLoading(false);
    }
  }, [historicalDate, setArticles, setError, setLoading]);

  useEffect(() => {
    void refresh();
    // A historical date's headlines never change — no point polling them.
    if (historicalDate) return undefined;
    const timer = window.setInterval(() => void refresh(), NEWS_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [refresh, historicalDate]);

  return { refresh };
}
