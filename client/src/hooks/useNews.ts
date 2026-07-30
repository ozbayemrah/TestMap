import { useCallback, useEffect } from 'react';
import { fetchNews } from '../services/dataService';
import { useNewsStore } from '../store/newsStore';
import { NEWS_REFRESH_MS } from '../utils/constants';

/** Fetches headlines on mount and every 60s; exposes a manual refresh. */
export function useNews(): { refresh: () => Promise<void> } {
  const setArticles = useNewsStore((s) => s.setArticles);
  const setLoading = useNewsStore((s) => s.setLoading);
  const setError = useNewsStore((s) => s.setError);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      // Always fetch the full set; filtering happens client-side so category
      // switches are instant and the new-article counter stays accurate.
      const response = await fetchNews('all', 50);
      setArticles(response.articles, response.source);
    } catch {
      setError('News service unreachable. Start the Express server on port 5000.');
    } finally {
      setLoading(false);
    }
  }, [setArticles, setError, setLoading]);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), NEWS_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  return { refresh };
}
