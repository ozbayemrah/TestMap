import { create } from 'zustand';
import type { NewsArticle, NewsCategory } from '../types';

export interface NewsState {
  articles: NewsArticle[];
  category: NewsCategory;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
  source: string;
  /** Articles that appeared since the user last interacted with the feed. */
  newCount: number;
  setArticles: (articles: NewsArticle[], source: string) => void;
  setCategory: (category: NewsCategory) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearNewCount: () => void;
}

export const useNewsStore = create<NewsState>((set, get) => ({
  articles: [],
  category: 'all',
  loading: false,
  error: null,
  lastUpdated: null,
  source: '—',
  newCount: 0,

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
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  clearNewCount: () => set({ newCount: 0 }),
}));

export const selectFilteredArticles = (state: NewsState): NewsArticle[] =>
  state.category === 'all'
    ? state.articles
    : state.articles.filter((a) => a.category === state.category);
