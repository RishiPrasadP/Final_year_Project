'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Bell,
  Bot,
  Calendar,
  FileText,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
} from 'lucide-react';
import { apiClient, ApiError } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import type { ActivityRecord, CaseRecord, ComplaintRecord, DashboardMetrics, DocumentRecord } from '@/types';
import { AuthGuard } from '@/features/auth/AuthGuard';
import { EmptyState, ErrorState, StatCard, StatusBadge } from '@/components/shared';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

function DashboardContent() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { notifications, unreadCount } = useNotificationStore();

  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [metricsData, casesData, docsData, activityData] = await Promise.all([
        apiClient.dashboard.getSummary(),
        user.role === 'judge' ? apiClient.judges.getAssignedCases() : apiClient.cases.list(),
        apiClient.documents.list(),
        apiClient.dashboard.getActivity(),
      ]);
      setMetrics(metricsData);
      setCases(casesData);
      setDocuments(docsData);
      setActivityLogs(activityData);

      if (user.role === 'client') {
        const myComplaints = await apiClient.complaints.listMine();
        setComplaints(myComplaints);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load your workspace data right now.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadDashboard();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadDashboard]);

  const upcomingHearings = useMemo(
    () =>
      cases
        .filter((c) => Boolean(c.next_hearing))
        .sort((a, b) => new Date(a.next_hearing!).getTime() - new Date(b.next_hearing!).getTime())
        .slice(0, 4),
    [cases],
  );

  const recentActivity = useMemo(() => {
    if (activityLogs.length > 0) {
      return activityLogs.slice(0, 5).map((a) => ({
        id: a.id,
        title: a.action.replace(/_/g, ' '),
        subtitle: `${a.resource_type}${a.resource_id ? ` · ${a.resource_id.slice(-8)}` : ''}`,
        date: new Date(a.timestamp).toLocaleDateString('en-IN'),
        href: a.resource_type === 'document' ? '/dashboard/documents' : '/dashboard/cases',
      }));
    }
    return cases.slice(0, 3).map((c) => ({
      id: `case_${c.id}`,
      title: `Case ${c.case_number}: ${c.title}`,
      subtitle: `Status: ${c.status.replace(/_/g, ' ')}`,
      date: new Date(c.filing_date).toLocaleDateString('en-IN'),
      href: '/dashboard/cases',
    }));
  }, [activityLogs, cases]);

  const quickActionCards = [
    {
      title: 'AI Legal Assistant',
      desc: 'Ask statutory questions in English, Tamil, or Hindi.',
      href: '/dashboard/ai-assistant',
      icon: <Bot className="w-5 h-5 text-saffron-600 dark:text-saffron-400" />,
      bg: 'bg-saffron-500/10',
    },
    {
      title: 'Legal AI Studio',
      desc: 'Analyze, summarize, draft, translate & research.',
      href: '/dashboard/ai-studio',
      icon: <Sparkles className="w-5 h-5 text-indiaGreen-600 dark:text-indiaGreen-400" />,
      bg: 'bg-indiaGreen-600/10',
    },
    {
      title: 'Document Services',
      desc: 'Upload and manage SHA-256 verified files.',
      href: '/dashboard/documents',
      icon: <FileText className="w-5 h-5 text-navy-900 dark:text-slate-200" />,
      bg: 'bg-navy-50 dark:bg-navy-800',
    },
    {
      title: 'Advocate Consultations',
      desc: 'Browse registered advocates and request slots.',
      href: '/dashboard/consultations',
      icon: <UserCheck className="w-5 h-5 text-indiaGreen-600 dark:text-indiaGreen-400" />,
      bg: 'bg-indiaGreen-600/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl bg-navy-900 text-white p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-card">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-saffron-300 text-xs font-semibold capitalize">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{user?.role} Workspace</span>
          </div>
          <h1 className="text-h1 text-white">
            {t('dashboards.welcome')} {user?.name}
          </h1>
          <p className="text-body-sm text-slate-300">
            {user?.court ? `${user.court} · ` : ''}
            {user?.bar_council_id ? `Bar ID: ${user.bar_council_id} · ` : ''}
            {user?.official_id ? `Official ID: ${user.official_id} · ` : ''}
            Your cases, documents, notifications, and AI tools in one place.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadDashboard()}
            disabled={loading}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
          <Button asChild variant="saffron" size="sm">
            <Link href="/dashboard/ai-assistant">
              <Bot className="w-4 h-4" />
              <span>AI Assistant</span>
            </Link>
          </Button>
          <Button asChild variant="green" size="sm">
            <Link href="/dashboard/ai-studio">
              <Sparkles className="w-4 h-4" />
              <span>AI Studio</span>
            </Link>
          </Button>
        </div>
      </section>

      {error && (
        <ErrorState message={error} onRetry={() => void loadDashboard()} retryLabel={t('common.retry')} />
      )}

      {/* Quick Action Cards */}
      <section aria-label="Quick actions" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {quickActionCards.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="surface-card-interactive rounded-2xl p-4 flex items-start gap-3.5 group"
          >
            <div className={`h-10 w-10 rounded-xl ${action.bg} flex items-center justify-center shrink-0`}>
              {action.icon}
            </div>
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-semibold text-foreground group-hover:text-navy-900 dark:group-hover:text-saffron-400 transition-colors truncate">
                {action.title}
              </p>
              <p className="text-xs text-muted-foreground leading-snug">{action.desc}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* KPI Row (Real Backend Counts) */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Cases"
            value={
              user?.role === 'client'
                ? metrics?.active_cases ?? cases.length
                : user?.role === 'admin'
                ? metrics?.total_cases ?? cases.length
                : metrics?.assigned_cases ?? cases.length
            }
            subtitle="Active records"
            icon={<Scale className="w-5 h-5" />}
          />
          <StatCard
            title="Documents"
            value={documents.length}
            subtitle="SHA-256 verified vault"
            icon={<FileText className="w-5 h-5" />}
          />
          <StatCard
            title="Upcoming Hearings"
            value={upcomingHearings.length}
            subtitle="Scheduled dates"
            icon={<Calendar className="w-5 h-5" />}
          />
          <StatCard
            title={
              user?.role === 'lawyer'
                ? 'Pending Consultations'
                : user?.role === 'admin'
                ? 'Registered Users'
                : 'Unread Alerts'
            }
            value={
              user?.role === 'lawyer'
                ? metrics?.pending_consultations ?? 0
                : user?.role === 'admin'
                ? metrics?.total_users ?? 0
                : metrics?.unread_notifications ?? unreadCount
            }
            isPositive={false}
            subtitle={user?.role === 'client' ? `${complaints.length} complaints` : 'Current count'}
            icon={<Bell className="w-5 h-5" />}
          />
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Case Overview */}
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-h3 text-foreground">{t('dashboards.caseOverview')}</h2>
              <Link
                href="/dashboard/cases"
                className="text-xs font-semibold text-navy-900 dark:text-saffron-400 hover:underline inline-flex items-center gap-1"
              >
                <span>{t('common.viewAll')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-2.5">
                <Skeleton className="h-16 rounded-xl" />
                <Skeleton className="h-16 rounded-xl" />
              </div>
            ) : cases.length === 0 ? (
              <EmptyState
                icon={<Scale className="w-5 h-5" />}
                title={t('dashboards.noCases')}
                description="Open Case Tracking to view assigned matters or prepare a structured e-complaint."
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link href="/dashboard/cases">Open Case Tracking</Link>
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {cases.slice(0, 4).map((c) => (
                  <Link
                    key={c.id}
                    href="/dashboard/cases"
                    className="p-4 rounded-xl border border-border bg-background hover:bg-muted/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-mono font-bold text-saffron-600 dark:text-saffron-400">
                        {c.case_number}
                      </span>
                      <p className="font-semibold text-sm text-foreground truncate">{c.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {c.court} · {c.category}
                      </p>
                    </div>
                    <StatusBadge status={c.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Document Overview */}
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-h3 text-foreground">{t('dashboards.documentOverview')}</h2>
              <Link
                href="/dashboard/documents"
                className="text-xs font-semibold text-navy-900 dark:text-saffron-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Open Services</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <Skeleton className="h-24 rounded-xl" />
            ) : documents.length === 0 ? (
              <EmptyState
                icon={<FileText className="w-5 h-5" />}
                title={t('dashboards.noDocuments')}
                description="Upload PDF, DOCX, PNG, or JPG files to store them with SHA-256 verification."
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link href="/dashboard/documents">Upload Document</Link>
                  </Button>
                }
              />
            ) : (
              <div className="divide-y divide-border">
                {documents.slice(0, 4).map((doc) => (
                  <div key={doc.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">{doc.title}</p>
                      <p className="text-muted-foreground font-mono truncate">
                        {(doc.size_bytes / 1024).toFixed(1)} KB · SHA-256 {doc.checksum.slice(0, 14)}...
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-indiaGreen-600/10 text-indiaGreen-700 dark:text-indiaGreen-300 font-semibold shrink-0">
                      v{doc.version}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <h2 className="text-h3 text-foreground">{t('dashboards.recentActivity')}</h2>
            {recentActivity.length === 0 ? (
              <p className="text-xs text-muted-foreground">No recent activity has been recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {recentActivity.map((act) => (
                  <Link
                    key={act.id}
                    href={act.href}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-border hover:bg-muted/60 transition-colors text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground capitalize truncate">{act.title}</p>
                      <p className="text-muted-foreground capitalize truncate">{act.subtitle}</p>
                    </div>
                    <span className="text-muted-foreground shrink-0">{act.date}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Profile Summary */}
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-navy-900 text-saffron-400 flex items-center justify-center font-bold shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-foreground truncate">{user?.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
            <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
              <span className="capitalize font-semibold text-indiaGreen-700 dark:text-indiaGreen-400">
                {user?.role} account
              </span>
              <Link href="/dashboard/profile" className="font-semibold text-navy-900 dark:text-saffron-400 hover:underline">
                Manage Profile →
              </Link>
            </div>
          </div>

          {/* Upcoming Hearings */}
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <h2 className="text-h3 text-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4 text-saffron-600 dark:text-saffron-400" />
              <span>{t('dashboards.upcomingHearings')}</span>
            </h2>
            {upcomingHearings.length === 0 ? (
              <p className="text-xs text-muted-foreground">No upcoming hearing dates scheduled.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {upcomingHearings.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl bg-muted/40 border border-border">
                    <p className="font-mono font-bold text-saffron-600 dark:text-saffron-400">
                      {new Date(c.next_hearing!).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                    <p className="font-semibold text-foreground truncate mt-0.5">{c.title}</p>
                    <p className="text-muted-foreground truncate">{c.court}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-h3 text-foreground flex items-center gap-2">
                <Bell className="w-4 h-4 text-indiaGreen-600 dark:text-indiaGreen-400" />
                <span>{t('nav.notifications')}</span>
              </h2>
              <Link href="/dashboard/notifications" className="text-xs font-semibold text-navy-900 dark:text-saffron-400 hover:underline">
                {t('common.viewAll')}
              </Link>
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-muted-foreground">No notifications in your inbox.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {notifications.slice(0, 3).map((n) => (
                  <div key={n.id} className="p-3 rounded-xl bg-muted/40 border border-border">
                    <p className="font-semibold text-foreground">{n.title}</p>
                    <p className="text-muted-foreground line-clamp-2 mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard title="NyayaSetu Workspace">
      <DashboardContent />
    </AuthGuard>
  );
}
