import { create } from 'zustand';
import type { NewsArticle, NewsCategory } from '../types';

export interface NewsState {
  articles: NewsArticle[];
  category: NewsCategory;
  /** Article sources (by name) the user has unchecked — hidden from the feed. */
  disabledSources: Set<string>;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
  source: string;
  /** Articles that appeared since the user last interacted with the feed. */
  newCount: number;
  /** YYYY-MM-DD — when set, the feed shows historical headlines for that day instead of live news. */
  historicalDate: string | null;
  setArticles: (articles: NewsArticle[], source: string) => void;
  setCategory: (category: NewsCategory) => void;
  toggleSource: (source: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearNewCount: () => void;
  setHistoricalDate: (date: string | null) => void;
}

export const useNewsStore = create<NewsState>((set, get) => ({
  articles: [],
  category: 'all',
  disabledSources: new Set(),
  loading: false,
  error: null,
  lastUpdated: null,
  source: '—',
  newCount: 0,
  historicalDate: null,

  setArticles: (articles, source) => {
    const previousIds = new Set(get().articles.map((a) => a.id));
    const fresh = previousIds.size === 0 ? 0 : articles.filter((a) => !previousIds.has(a.id)).length;
    set((state) => ({
      articles,
      source,
      lastUpdated: new Date().toISOString(),
      error: null,
      newCount: state.newCount + fresh,
    }));
  },
  setCategory: (category) => set({ category, newCount: 0 }),
  toggleSource: (source) =>
    set((state) => {
      const next = new Set(state.disabledSources);
      if (next.has(source)) next.delete(source);
      else next.add(source);
      return { disabledSources: next };
    }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  clearNewCount: () => set({ newCount: 0 }),
  setHistoricalDate: (date) => set({ historicalDate: date, newCount: 0 }),
}));

export const selectArticleSources = (state: NewsState): string[] =>
  Array.from(new Set(state.articles.map((a) => a.source))).sort();

export const selectFilteredArticles = (state: NewsState): NewsArticle[] =>
  state.articles.filter(
    (a) =>
      (state.category === 'all' || a.category === state.category) && !state.disabledSources.has(a.source),
  );
