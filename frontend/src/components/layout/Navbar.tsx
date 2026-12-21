'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Scale,
  Search,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';

interface NavbarProps {
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch }) => {
  const { t } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const closeDrawerRef = useRef<HTMLButtonElement>(null);

  const navLinks = [
    { path: '/', label: t('nav.home') },
    { path: '/about', label: t('nav.about') },
    { path: '/legal-resources', label: t('nav.legalResources') },
    { path: '/dashboard/ai-assistant', label: t('nav.aiAssistant') },
    { path: '/dashboard/documents', label: t('nav.documentStudio') },
    { path: '/contact', label: t('nav.contact') },
  ];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      closeDrawerRef.current?.focus();
    }
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-card/95 backdrop-blur-md border-b border-border">
      {/* Subtle Tricolor Inspiration Accent */}
      <div className="h-[3px] w-full tricolor-hairline" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Brand Identity */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl p-1"
        >
          <div className="h-10 w-10 rounded-xl bg-navy-900 text-saffron-500 flex items-center justify-center shadow-sm">
            <Scale className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="font-display font-extrabold text-lg tracking-tight text-navy-900 dark:text-white block">
              NyayaSetu
            </span>
            <span className="text-[11px] font-medium text-muted-foreground hidden sm:block">
              {t('brand.tagline')}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive =
              link.path === '/'
                ? pathname === '/'
                : pathname === link.path || pathname.startsWith(`${link.path}/`);
            return (
              <Link
                key={link.path}
                href={link.path}
                className={`min-h-[40px] inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isActive
                    ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950 font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Utility & Account Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t('common.search')}
            title={`${t('common.search')} (Ctrl+K)`}
            className="inline-flex h-11 items-center gap-2 px-3 rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted border border-border bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="w-4 h-4 text-navy-800 dark:text-saffron-400" />
            <span className="hidden md:inline">{t('common.search')}</span>
          </button>

          <LanguageSwitcher />
          <ThemeToggle />

          {isAuthenticated ? (
            <div ref={profileRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                className="inline-flex min-h-[44px] items-center gap-2 px-3 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <User className="w-4 h-4 text-[#138A52]" />
                <span className="max-w-[110px] truncate">{user?.name || 'Account'}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 surface-card rounded-xl shadow-elevated py-1.5 z-50"
                >
                  <div className="px-3.5 py-2 border-b border-border">
                    <p className="text-xs font-bold text-foreground truncate">{user?.name}</p>
                    <p className="text-[11px] text-muted-foreground capitalize">{user?.role}</p>
                  </div>
                  <Link
                    role="menuitem"
                    href="/dashboard"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex min-h-[40px] items-center gap-2 px-3.5 py-2 text-xs font-medium hover:bg-muted"
                  >
                    <LayoutDashboard className="w-4 h-4 text-saffron-500" />
                    <span>{t('nav.dashboard')}</span>
                  </Link>
                  <Link
                    role="menuitem"
                    href="/dashboard/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex min-h-[40px] items-center gap-2 px-3.5 py-2 text-xs font-medium hover:bg-muted"
                  >
                    <User className="w-4 h-4 text-navy-700 dark:text-slate-300" />
                    <span>{t('nav.profile')}</span>
                  </Link>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex min-h-[40px] items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#D64545] hover:bg-destructive/10 text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t('nav.logout')}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/login">
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{t('nav.login')}</span>
                </Link>
              </Button>
              <Button asChild variant="default" size="sm">
                <Link href="/register">
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{t('nav.register')}</span>
                </Link>
              </Button>
            </div>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-expanded={mobileMenuOpen}
            aria-label={t('nav.menu')}
            className="xl:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Slide-in Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
              className="fixed top-0 right-0 bottom-0 w-[85vw] max-w-sm bg-card border-l border-border shadow-elevated flex flex-col justify-between p-5 overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div className="flex items-center gap-2">
                    <div className="h-9 w-9 rounded-lg bg-navy-900 text-saffron-500 flex items-center justify-center">
                      <Scale className="w-4 h-4" />
                    </div>
                    <span className="font-display font-extrabold text-base text-foreground">NyayaSetu</span>
                  </div>
                  <button
                    ref={closeDrawerRef}
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label={t('nav.closeMenu')}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border hover:bg-muted"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav aria-label="Mobile public navigation" className="space-y-1">
                  {navLinks.map((link) => {
                    const isActive =
                      link.path === '/'
                        ? pathname === '/'
                        : pathname === link.path || pathname.startsWith(`${link.path}/`);
                    return (
                      <Link
                        key={link.path}
                        href={link.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex min-h-[44px] items-center px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950'
                            : 'text-foreground hover:bg-muted'
                        }`}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                  <Link
                    href="/downloads"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] items-center px-3.5 py-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-muted"
                  >
                    {t('nav.downloads')}
                  </Link>
                </nav>
              </div>

              <div className="pt-4 border-t border-border space-y-2.5">
                {isAuthenticated ? (
                  <>
                    <Button asChild variant="default" className="w-full">
                      <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                        <LayoutDashboard className="w-4 h-4" />
                        <span>{t('nav.dashboard')}</span>
                      </Link>
                    </Button>
                    <Button type="button" variant="destructive" className="w-full" onClick={handleLogout}>
                      <LogOut className="w-4 h-4" />
                      <span>{t('nav.logout')}</span>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                        <LogIn className="w-4 h-4" />
                        <span>{t('nav.login')}</span>
                      </Link>
                    </Button>
                    <Button asChild variant="default" className="w-full">
                      <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                        <UserPlus className="w-4 h-4" />
                        <span>{t('nav.register')}</span>
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
};
