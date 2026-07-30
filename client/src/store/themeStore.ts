import { create } from 'zustand';

export type ThemeName = 'dark' | 'light';

const STORAGE_KEY = 'spen.theme';

function readStoredTheme(): ThemeName {
  if (typeof window === 'undefined') return 'dark';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // Private mode / storage disabled — fall through to the default.
  }
  return 'dark';
}

/** Applies the theme to <html> so the CSS token sets switch over. */
function applyTheme(theme: ThemeName): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Persistence is best-effort.
  }
}

export interface ThemeState {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: readStoredTheme(),
  setTheme: (theme) => {
    applyTheme(theme);
    set({ theme });
  },
  toggleTheme: () => get().setTheme(get().theme === 'dark' ? 'light' : 'dark'),
}));

/** Sets the attribute before first paint so there is no flash of the wrong theme. */
export function initTheme(): void {
  applyTheme(useThemeStore.getState().theme);
}
