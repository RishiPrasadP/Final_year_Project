'use client';

import { create } from 'zustand';
import { apiClient } from '@/lib/api';
import type { NotificationRecord } from '@/types';

interface NotificationState {
  notifications: NotificationRecord[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  reset: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,

  fetchNotifications: async () => {
    set({ loading: true, error: null });
    try {
      const items = await apiClient.notifications.list();
      set({
        notifications: items,
        unreadCount: items.filter((n) => !n.read).length,
        loading: false,
      });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load notifications',
      });
    }
  },

  markAsRead: async (id) => {
    const prev = get().notifications;
    const optimistic = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
    set({ notifications: optimistic, unreadCount: optimistic.filter((n) => !n.read).length });
    try {
      await apiClient.notifications.markRead(id);
    } catch (err) {
      set({
        notifications: prev,
        unreadCount: prev.filter((n) => !n.read).length,
        error: err instanceof Error ? err.message : 'Failed to mark notification as read',
      });
    }
  },

  markAllAsRead: async () => {
    const prev = get().notifications;
    const optimistic = prev.map((n) => ({ ...n, read: true }));
    set({ notifications: optimistic, unreadCount: 0 });
    try {
      await apiClient.notifications.markAllRead();
    } catch (err) {
      set({
        notifications: prev,
        unreadCount: prev.filter((n) => !n.read).length,
        error: err instanceof Error ? err.message : 'Failed to mark all as read',
      });
    }
  },

  reset: () => set({ notifications: [], unreadCount: 0, loading: false, error: null }),
}));
