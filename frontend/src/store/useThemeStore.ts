'use client';

import { create } from 'zustand';

const THEME_KEY = 'nyayasetu_theme';

interface ThemeState {
  isDarkMode: boolean;
  mounted: boolean;
  initTheme: () => void;
  toggleTheme: () => void;
  setTheme: (dark: boolean) => void;
}

function applyTheme(dark: boolean): void {
  if (typeof document === 'undefined') return;
  if (dark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export const useThemeStore = create<ThemeState>((set) => ({
  isDarkMode: false,
  mounted: false,

  initTheme: () => {
    if (typeof window === 'undefined') return;
    const saved = localStorage.getItem(THEME_KEY);
    const dark = saved !== null ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(dark);
    set({ isDarkMode: dark, mounted: true });
  },

  toggleTheme: () =>
    set((state) => {
      const nextDark = !state.isDarkMode;
      applyTheme(nextDark);
      if (typeof window !== 'undefined') {
        localStorage.setItem(THEME_KEY, nextDark ? 'dark' : 'light');
      }
      return { isDarkMode: nextDark };
    }),

  setTheme: (dark) =>
    set(() => {
      applyTheme(dark);
      if (typeof window !== 'undefined') {
        localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
      }
      return { isDarkMode: dark };
    }),
}));
