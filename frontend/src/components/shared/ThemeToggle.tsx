'use client';

import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '@/store/useThemeStore';

export const ThemeToggle: React.FC = () => {
  const { isDarkMode, mounted, toggleTheme } = useThemeStore();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors border border-border bg-card hover:bg-muted text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
      title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {mounted && isDarkMode ? (
        <Sun className="w-4 h-4 text-saffron-400" />
      ) : (
        <Moon className="w-4 h-4 text-navy-900 dark:text-slate-200" />
      )}
    </button>
  );
};
