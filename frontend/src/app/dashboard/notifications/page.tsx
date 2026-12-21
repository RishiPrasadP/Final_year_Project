'use client';

import React from 'react';
import { AlertCircle, Bell, Check, Clock, FileText, Megaphone, RefreshCw } from 'lucide-react';
import { useNotificationStore } from '@/store/useNotificationStore';
import { AuthGuard } from '@/features/auth/AuthGuard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

function NotificationsWorkspace() {
  const { notifications, unreadCount, loading, error, fetchNotifications, markAsRead, markAllAsRead } =
    useNotificationStore();

  const getIcon = (type?: string) => {
    switch (type) {
      case 'hearing':
        return <Clock className="w-5 h-5 text-saffron-500" />;
      case 'document':
        return <FileText className="w-5 h-5 text-navy-800 dark:text-saffron-400" />;
      case 'announcement':
        return <Megaphone className="w-5 h-5 text-[#138A52]" />;
      default:
        return <Bell className="w-5 h-5 text-saffron-500" />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-h1 text-foreground">Notifications &amp; Alerts</h1>
          <p className="text-caption text-muted-foreground">
            {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => void fetchNotifications()} disabled={loading}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
          <Button type="button" variant="green" size="sm" onClick={() => void markAllAsRead()} disabled={unreadCount === 0}>
            <Check className="w-3.5 h-3.5" />
            <span>Mark All Read</span>
          </Button>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30 text-[#D64545] text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="surface-card p-5 sm:p-6 rounded-2xl divide-y divide-border">
        {loading ? (
          <div className="space-y-3 py-2">
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Bell className="w-8 h-8 text-muted-foreground mx-auto" />
            <h2 className="text-h3 text-foreground">No Notifications</h2>
            <p className="text-caption text-muted-foreground">
              Hearing updates and system announcements will appear here.
            </p>
          </div>
        ) : (
          notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => !n.read && void markAsRead(n.id)}
              className={`w-full min-h-[56px] text-left py-4 flex items-start gap-4 transition-colors ${
                !n.read ? 'bg-saffron-500/5 -mx-3 px-3 rounded-xl' : ''
              }`}
            >
              <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                {getIcon(n.type)}
              </div>
              <div className="flex-1 space-y-1 min-w-0">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <h2 className="font-bold text-sm text-foreground flex items-center gap-2">
                    <span>{n.title}</span>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-saffron-500 shrink-0" />}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {n.created_at ? new Date(n.created_at).toLocaleString('en-IN') : n.timestamp || ''}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{n.message}</p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <AuthGuard title="Notifications Center">
      <NotificationsWorkspace />
    </AuthGuard>
  );
}
