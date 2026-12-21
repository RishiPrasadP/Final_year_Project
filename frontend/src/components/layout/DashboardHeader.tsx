'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Bell, LogIn, LogOut, Menu, Scale, Search, User } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';

interface DashboardHeaderProps {
  onOpenMobileSidebar: () => void;
  onOpenSearch: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  onOpenMobileSidebar,
  onOpenSearch,
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { unreadCount } = useNotificationStore();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-card/95 backdrop-blur-md border-b border-border">
      <div className="h-[3px] w-full tricolor-hairline" aria-hidden="true" />
      <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open workspace navigation"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card hover:bg-muted shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl p-1"
          >
            <div className="h-9 w-9 rounded-xl bg-navy-900 text-saffron-400 flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4" />
            </div>
            <div className="truncate">
              <span className="font-display font-extrabold text-base text-foreground block truncate">
                NyayaSetu
              </span>
              <span className="text-[11px] text-muted-foreground hidden sm:block truncate">
                {user ? `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} Workspace` : 'Workspace'}
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t('common.search')}
            title={`${t('common.search')} (Ctrl+K)`}
            className="inline-flex h-10 w-10 sm:w-auto items-center justify-center gap-2 sm:px-3 rounded-xl border border-border bg-card hover:bg-muted text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <Search className="w-4 h-4" />
            <span className="hidden md:inline">{t('common.search')}</span>
          </button>

          <LanguageSwitcher />
          <ThemeToggle />

          {isAuthenticated ? (
            <>
              <Link
                href="/dashboard/notifications"
                aria-label={t('nav.notifications')}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card hover:bg-muted transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-saffron-500 text-navy-950 text-[10px] font-bold flex items-center justify-center shadow-soft">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <Link
                href="/dashboard/profile"
                aria-label={t('nav.profile')}
                className="hidden sm:inline-flex h-10 items-center gap-2 px-3 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold transition-colors"
              >
                <User className="w-4 h-4 text-indiaGreen-600 dark:text-indiaGreen-400" />
                <span className="max-w-[110px] truncate">{user?.name}</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                aria-label={t('nav.logout')}
                title={t('nav.logout')}
                className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card hover:bg-destructive/10 hover:text-[#C53939] transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <Button asChild variant="default" size="sm">
              <Link href="/login">
                <LogIn className="w-3.5 h-3.5" />
                <span>{t('nav.login')}</span>
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
