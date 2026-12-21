'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Bot,
  ChevronLeft,
  ChevronRight,
  FileText,
  Home,
  LayoutDashboard,
  Scale,
  Settings,
  Sparkles,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useNotificationStore } from '@/store/useNotificationStore';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { unreadCount } = useNotificationStore();

  const items = [
    { path: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { path: '/dashboard/ai-assistant', label: t('nav.aiAssistant'), icon: Bot },
    { path: '/dashboard/ai-studio', label: t('nav.aiStudio'), icon: Sparkles },
    { path: '/dashboard/cases', label: t('nav.cases'), icon: Scale },
    { path: '/dashboard/documents', label: t('nav.documents'), icon: FileText },
    { path: '/dashboard/consultations', label: t('nav.consultations'), icon: UserCheck },
    { path: '/dashboard/notifications', label: t('nav.notifications'), icon: Bell, badge: unreadCount },
    { path: '/dashboard/profile', label: t('nav.profile'), icon: User },
    { path: '/dashboard/settings', label: t('nav.settings'), icon: Settings },
  ];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) onCloseMobile();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen, onCloseMobile]);

  const renderLinks = (isCollapsed: boolean, onClickLink?: () => void) => (
    <nav aria-label="Dashboard workspace navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.path === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(item.path);
        return (
          <Link
            key={item.path}
            href={item.path}
            onClick={onClickLink}
            title={isCollapsed ? item.label : undefined}
            className={`relative flex min-h-[42px] items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isActive
                ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950 font-semibold shadow-soft'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            } ${isCollapsed ? 'justify-center px-0' : ''}`}
          >
            <Icon className="w-[18px] h-[18px] shrink-0" />
            {!isCollapsed && <span className="truncate flex-1">{item.label}</span>}
            {!isCollapsed && item.badge && item.badge > 0 ? (
              <span
                className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                  isActive
                    ? 'bg-saffron-400 text-navy-950 dark:bg-navy-900 dark:text-white'
                    : 'bg-saffron-500/15 text-saffron-700 dark:text-saffron-300'
                }`}
              >
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile Slide-In Dashboard Drawer (< lg) */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard navigation">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-navy-950/60"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
              className="fixed top-0 left-0 bottom-0 w-[84vw] max-w-xs bg-card border-r border-border shadow-elevated flex flex-col"
            >
              <div className="p-4 flex items-center justify-between border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-navy-900 text-saffron-400 flex items-center justify-center">
                    <Scale className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-display font-extrabold text-sm text-foreground block">NyayaSetu</span>
                    <span className="text-[11px] text-muted-foreground capitalize">
                      {user ? `${user.role} workspace` : 'Workspace'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close workspace menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border hover:bg-muted"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {renderLinks(false, onCloseMobile)}

              <div className="p-3 border-t border-border">
                <Link
                  href="/"
                  onClick={onCloseMobile}
                  className="flex min-h-[42px] items-center gap-2.5 px-3 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <Home className="w-4 h-4" />
                  <span>Back to Public Website</span>
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Persistent Sidebar (>= lg) */}
      <aside
        className={`hidden lg:flex flex-col h-[calc(100vh-4.25rem)] sticky top-[4.25rem] transition-all duration-200 border-r border-border bg-card shrink-0 ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        <div className="p-3 flex items-center justify-between border-b border-border">
          {!collapsed && (
            <span className="text-eyebrow text-muted-foreground px-1">
              Workspace
            </span>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {!collapsed && user && (
          <div className="p-3.5 mx-3 mt-3 rounded-xl bg-navy-900 text-white">
            <p className="text-[11px] uppercase font-bold tracking-wider text-saffron-400">
              {user.role} Account
            </p>
            <p className="font-semibold text-sm truncate mt-0.5">{user.name}</p>
            <p className="text-[11px] text-slate-300 truncate">{user.email}</p>
          </div>
        )}

        {renderLinks(collapsed)}

        <div className="p-3 border-t border-border">
          <Link
            href="/"
            title={collapsed ? 'Public Website' : undefined}
            className={`flex min-h-[40px] items-center gap-2.5 px-3 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors ${
              collapsed ? 'justify-center px-0' : ''
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Public Website</span>}
          </Link>
        </div>
      </aside>
    </>
  );
};
