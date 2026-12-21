'use client';

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import ta from './locales/ta.json';
import hi from './locales/hi.json';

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
}

export function restoreSavedLanguage(): void {
  if (typeof window === 'undefined') return;
  const saved = localStorage.getItem('nyayasetu_lang') || localStorage.getItem('lil_lang');
  if (saved && ['en', 'ta', 'hi'].includes(saved) && i18n.language !== saved) {
    i18n.changeLanguage(saved);
  }
}

export default i18n;
