'use client';

import React, { useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';
import { MotionConfig } from 'framer-motion';
import i18n, { restoreSavedLanguage } from '@/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { ToastProvider } from '@/components/ui/toast';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const initTheme = useThemeStore((s) => s.initTheme);
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);
  const resetNotifications = useNotificationStore((s) => s.reset);

  useEffect(() => {
    initTheme();
    restoreSavedLanguage();
    void hydrateAuth();
  }, [initTheme, hydrateAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      void fetchNotifications();
    } else {
      resetNotifications();
    }
  }, [isAuthenticated, fetchNotifications, resetNotifications]);

  return (
    <MotionConfig reducedMotion="user">
      <I18nextProvider i18n={i18n}>
        <ToastProvider>{children}</ToastProvider>
      </I18nextProvider>
    </MotionConfig>
  );
}
