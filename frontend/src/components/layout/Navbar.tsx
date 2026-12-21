'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Bot,
  ChevronDown,
  Download,
  FileText,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Scale,
  Search,
  Settings,
  Sparkles,
  User,
  UserCheck,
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

interface NavDropdownItem {
  path: string;
  label: string;
  description: string;
  icon: React.ReactNode;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch }) => {
  const { t } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'services' | 'ai' | 'profile' | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const closeDrawerRef = useRef<HTMLButtonElement>(null);

  const serviceItems: NavDropdownItem[] = [
    {
      path: '/legal-resources',
      label: t('nav.legalResources'),
      description: 'Fundamental Rights & BNS, BNSS, BSA guides',
      icon: <BookOpen className="w-4 h-4 text-saffron-600 dark:text-saffron-400" />,
    },
    {
      path: '/dashboard/documents',
      label: t('nav.documentStudio'),
      description: 'Upload, verify SHA-256 & manage legal files',
      icon: <FileText className="w-4 h-4 text-navy-800 dark:text-slate-200" />,
    },
    {
      path: '/dashboard/cases',
      label: t('nav.cases'),
      description: 'Case timelines, hearings & e-complaints',
      icon: <Scale className="w-4 h-4 text-indiaGreen-600 dark:text-indiaGreen-400" />,
    },
    {
      path: '/dashboard/consultations',
      label: t('nav.consultations'),
      description: 'Connect with registered advocates',
      icon: <UserCheck className="w-4 h-4 text-navy-800 dark:text-indiaGreen-400" />,
    },
    {
      path: '/downloads',
      label: t('nav.downloads'),
      description: 'RTI, BSA Sec 63 & notice templates',
      icon: <Download className="w-4 h-4 text-muted-foreground" />,
    },
  ];

  const aiItems: NavDropdownItem[] = [
    {
      path: '/dashboard/ai-assistant',
      label: t('nav.aiAssistant'),
      description: 'Multilingual conversational legal Q&A',
      icon: <Bot className="w-4 h-4 text-saffron-600 dark:text-saffron-400" />,
    },
    {
      path: '/dashboard/ai-studio',
      label: t('nav.aiStudio'),
      description: 'Analyze, summarize, draft, translate & research',
      icon: <Sparkles className="w-4 h-4 text-indiaGreen-600 dark:text-indiaGreen-400" />,
    },
  ];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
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
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    router.push('/login');
  };

  const isRouteActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`);

  const servicesActive = serviceItems.some((item) => isRouteActive(item.path));
  const aiActive = aiItems.some((item) => isRouteActive(item.path));

  const renderDropdownPanel = (items: NavDropdownItem[], align: 'left' | 'right' = 'left') => (
    <motion.div
      role="menu"
      initial={{ opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.98 }}
      transition={{ duration: 0.14 }}
      className={`absolute ${align === 'right' ? 'right-0' : 'left-0'} mt-2 w-72 rounded-2xl border border-border bg-card shadow-elevated p-2 z-50`}
    >
      {items.map((item) => {
        const active = isRouteActive(item.path);
        return (
          <Link
            key={item.path}
            role="menuitem"
            href={item.path}
            onClick={() => setOpenDropdown(null)}
            className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              active ? 'bg-navy-50 dark:bg-navy-800/80' : 'hover:bg-muted'
            }`}
          >
            <div className="h-9 w-9 rounded-lg bg-background border border-border flex items-center justify-center shrink-0 mt-0.5">
              {item.icon}
            </div>
            <div className="min-w-0">
              <span className={`block text-xs font-semibold ${active ? 'text-navy-900 dark:text-saffron-400' : 'text-foreground'}`}>
                {item.label}
              </span>
              <span className="block text-[11px] text-muted-foreground leading-snug mt-0.5">
                {item.description}
              </span>
            </div>
          </Link>
        );
      })}
    </motion.div>
  );

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full bg-card/95 backdrop-blur-md border-b border-border"
    >
      {/* Subtle tricolor brand accent */}
      <div className="h-[3px] w-full tricolor-hairline" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Identity */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl p-1"
        >
          <div className="h-9 w-9 rounded-xl bg-navy-900 text-saffron-400 flex items-center justify-center shadow-soft shrink-0">
            <Scale className="w-[18px] h-[18px]" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="font-display font-extrabold text-[17px] tracking-tight text-navy-900 dark:text-white block">
              NyayaSetu
            </span>
            <span className="text-[11px] font-medium text-muted-foreground hidden sm:block">
              {t('brand.tagline')}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          <Link
            href="/"
            onClick={() => setOpenDropdown(null)}
            className={`min-h-[38px] inline-flex items-center px-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isRouteActive('/')
                ? 'text-navy-900 dark:text-saffron-400 font-semibold bg-navy-50 dark:bg-white/5'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
            }`}
          >
            {t('nav.home')}
          </Link>

          <Link
            href="/about"
            onClick={() => setOpenDropdown(null)}
            className={`min-h-[38px] inline-flex items-center px-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isRouteActive('/about')
                ? 'text-navy-900 dark:text-saffron-400 font-semibold bg-navy-50 dark:bg-white/5'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
            }`}
          >
            {t('nav.about')}
          </Link>

          {/* Legal Services Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'services'}
              aria-haspopup="menu"
              onClick={() => setOpenDropdown((v) => (v === 'services' ? null : 'services'))}
              className={`min-h-[38px] inline-flex items-center gap-1 px-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                servicesActive || openDropdown === 'services'
                  ? 'text-navy-900 dark:text-saffron-400 font-semibold bg-navy-50 dark:bg-white/5'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
              }`}
            >
              <span>{t('nav.legalServices')}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                  openDropdown === 'services' ? 'rotate-180' : ''
                }`}
              />
            </button>
            <AnimatePresence>
              {openDropdown === 'services' && renderDropdownPanel(serviceItems)}
            </AnimatePresence>
          </div>

          {/* AI Tools Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === 'ai'}
              aria-haspopup="menu"
              onClick={() => setOpenDropdown((v) => (v === 'ai' ? null : 'ai'))}
              className={`min-h-[38px] inline-flex items-center gap-1 px-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                aiActive || openDropdown === 'ai'
                  ? 'text-navy-900 dark:text-saffron-400 font-semibold bg-navy-50 dark:bg-white/5'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
              }`}
            >
              <span>{t('nav.aiSuite')}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                  openDropdown === 'ai' ? 'rotate-180' : ''
                }`}
              />
            </button>
            <AnimatePresence>
              {openDropdown === 'ai' && renderDropdownPanel(aiItems)}
            </AnimatePresence>
          </div>

          <Link
            href="/contact"
            onClick={() => setOpenDropdown(null)}
            className={`min-h-[38px] inline-flex items-center px-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isRouteActive('/contact')
                ? 'text-navy-900 dark:text-saffron-400 font-semibold bg-navy-50 dark:bg-white/5'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
            }`}
          >
            {t('nav.contact')}
          </Link>
        </nav>

        {/* Right Utility & Account Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t('common.search')}
            title={`${t('common.search')} (Ctrl+K)`}
            className="inline-flex h-10 w-10 sm:w-auto items-center justify-center gap-2 sm:px-3 rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted border border-border bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="w-4 h-4" />
            <span className="hidden xl:inline">{t('common.search')}</span>
          </button>

          <LanguageSwitcher />
          <ThemeToggle />

          {isAuthenticated ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setOpenDropdown((v) => (v === 'profile' ? null : 'profile'))}
                aria-expanded={openDropdown === 'profile'}
                aria-haspopup="menu"
                className="inline-flex min-h-[40px] items-center gap-2 px-3 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="h-6 w-6 rounded-full bg-navy-900 text-saffron-400 flex items-center justify-center text-[11px] font-bold">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
                <span className="max-w-[96px] truncate hidden md:inline">{user?.name || 'Account'}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>

              <AnimatePresence>
                {openDropdown === 'profile' && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-card shadow-elevated py-1.5 z-50"
                  >
                    <div className="px-3.5 py-2.5 border-b border-border">
                      <p className="text-xs font-bold text-foreground truncate">{user?.name}</p>
                      <p className="text-[11px] text-muted-foreground capitalize">{user?.role} account</p>
                    </div>
                    <div className="p-1">
                      <Link
                        role="menuitem"
                        href="/dashboard"
                        onClick={() => setOpenDropdown(null)}
                        className="flex min-h-[38px] items-center gap-2.5 px-3 rounded-lg text-xs font-medium hover:bg-muted"
                      >
                        <LayoutDashboard className="w-4 h-4 text-saffron-600 dark:text-saffron-400" />
                        <span>{t('nav.dashboard')}</span>
                      </Link>
                      <Link
                        role="menuitem"
                        href="/dashboard/profile"
                        onClick={() => setOpenDropdown(null)}
                        className="flex min-h-[38px] items-center gap-2.5 px-3 rounded-lg text-xs font-medium hover:bg-muted"
                      >
                        <User className="w-4 h-4 text-navy-700 dark:text-slate-300" />
                        <span>{t('nav.profile')}</span>
                      </Link>
                      <Link
                        role="menuitem"
                        href="/dashboard/settings"
                        onClick={() => setOpenDropdown(null)}
                        className="flex min-h-[38px] items-center gap-2.5 px-3 rounded-lg text-xs font-medium hover:bg-muted"
                      >
                        <Settings className="w-4 h-4 text-muted-foreground" />
                        <span>{t('nav.settings')}</span>
                      </Link>
                    </div>
                    <div className="p-1 border-t border-border">
                      <button
                        role="menuitem"
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex min-h-[38px] items-center gap-2.5 px-3 rounded-lg text-xs font-medium text-[#C53939] hover:bg-destructive/10 text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t('nav.logout')}</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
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
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Slide-in Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-navy-950/60"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
              className="fixed top-0 right-0 bottom-0 w-[86vw] max-w-sm bg-card border-l border-border shadow-elevated flex flex-col justify-between p-5 overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-border pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-navy-900 text-saffron-400 flex items-center justify-center">
                      <Scale className="w-4 h-4" />
                    </div>
                    <span className="font-display font-extrabold text-base text-foreground">NyayaSetu</span>
                  </div>
                  <button
                    ref={closeDrawerRef}
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label={t('nav.closeMenu')}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border hover:bg-muted"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav aria-label="Mobile public navigation" className="space-y-4">
                  <div className="space-y-1">
                    <Link
                      href="/"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex min-h-[44px] items-center px-3.5 rounded-xl text-sm font-semibold transition-colors ${
                        isRouteActive('/')
                          ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950'
                          : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      {t('nav.home')}
                    </Link>
                    <Link
                      href="/about"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex min-h-[44px] items-center px-3.5 rounded-xl text-sm font-semibold transition-colors ${
                        isRouteActive('/about')
                          ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950'
                          : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      {t('nav.about')}
                    </Link>
                    <Link
                      href="/contact"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex min-h-[44px] items-center px-3.5 rounded-xl text-sm font-semibold transition-colors ${
                        isRouteActive('/contact')
                          ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950'
                          : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      {t('nav.contact')}
                    </Link>
                  </div>

                  <div className="space-y-1 pt-2 border-t border-border">
                    <p className="px-3.5 pb-1 text-eyebrow text-muted-foreground">{t('nav.aiSuite')}</p>
                    {aiItems.map((item) => (
                      <Link
                        key={item.path}
                        href={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex min-h-[44px] items-center gap-3 px-3.5 rounded-xl text-sm font-medium transition-colors ${
                          isRouteActive(item.path)
                            ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950 font-semibold'
                            : 'text-foreground hover:bg-muted'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-1 pt-2 border-t border-border">
                    <p className="px-3.5 pb-1 text-eyebrow text-muted-foreground">{t('nav.legalServices')}</p>
                    {serviceItems.map((item) => (
                      <Link
                        key={item.path}
                        href={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex min-h-[44px] items-center gap-3 px-3.5 rounded-xl text-sm font-medium transition-colors ${
                          isRouteActive(item.path)
                            ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950 font-semibold'
                            : 'text-foreground hover:bg-muted'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </Link>
                    ))}
                  </div>
                </nav>
              </div>

              <div className="pt-5 mt-4 border-t border-border space-y-2.5">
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
