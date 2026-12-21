'use client';

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import ta from './locales/ta.json';
import hi from './locales/hi.json';

function syncDocumentLang(lang: string): void {
  if (typeof document === 'undefined') return;
  const code = ['en', 'ta', 'hi'].includes(lang) ? lang : 'en';
  document.documentElement.lang = code;
}

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      ta: { translation: ta },
      hi: { translation: hi },
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

  i18n.on('languageChanged', (lng) => {
    syncDocumentLang(lng);
  });
}

export function restoreSavedLanguage(): void {
  if (typeof window === 'undefined') return;
  const saved = localStorage.getItem('nyayasetu_lang') || localStorage.getItem('lil_lang');
  if (saved && ['en', 'ta', 'hi'].includes(saved)) {
    if (i18n.language !== saved) {
      void i18n.changeLanguage(saved);
    }
    syncDocumentLang(saved);
  } else {
    syncDocumentLang(i18n.language || 'en');
  }
}

export default i18n;
