'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, Globe } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
] as const;

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentLang = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLanguageChange = (code: string) => {
    void i18n.changeLanguage(code);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nyayasetu_lang', code);
    }
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label="Select portal language"
        className="inline-flex min-h-[44px] items-center gap-1.5 px-3 rounded-xl text-xs font-semibold transition-colors hover:bg-muted border border-border bg-card text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Globe className="w-4 h-4 text-saffron-500 shrink-0" />
        <span className="hidden sm:inline">{currentLang.native}</span>
        <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Languages"
          className="absolute right-0 mt-2 w-44 surface-card rounded-xl shadow-elevated py-1.5 z-50"
        >
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              role="option"
              aria-selected={i18n.language === lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className="w-full min-h-[44px] flex items-center justify-between px-3.5 py-2 text-xs text-left hover:bg-muted transition-colors text-foreground focus-visible:outline-none focus-visible:bg-muted"
            >
              <div>
                <span className="font-semibold block">{lang.native}</span>
                <span className="text-[11px] text-muted-foreground">{lang.label}</span>
              </div>
              {i18n.language === lang.code && (
                <Check className="w-4 h-4 text-[#138A52] shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
