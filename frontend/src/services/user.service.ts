import { request } from '@/services/httpClient';
import type { ActivityRecord, AuthUser, DashboardMetrics, NotificationRecord, UserRole } from '@/types';

export const userService = {
  getMe(): Promise<AuthUser> {
    return request<AuthUser>('/users/profile');
  },
  updateMe(payload: {
    name?: string;
    mobile?: string;
    address?: string;
    preferences?: Record<string, unknown>;
  }): Promise<AuthUser> {
    return request<AuthUser>('/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  updatePassword(payload: { current_password: string; new_password: string }): Promise<{ updated: boolean }> {
    return request<{ updated: boolean }>('/users/password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};

export const dashboardService = {
  getSummary(): Promise<DashboardMetrics> {
    return request<DashboardMetrics>('/dashboard/summary');
  },
  getActivity(): Promise<ActivityRecord[]> {
    return request<ActivityRecord[]>('/dashboard/activity');
  },
  getForRole(role: UserRole): Promise<DashboardMetrics> {
    return request<DashboardMetrics>(`/dashboard/${role}`);
  },
};

export const notificationService = {
  list(): Promise<NotificationRecord[]> {
    return request<NotificationRecord[]>('/notifications');
  },
  markRead(notificationId: string): Promise<NotificationRecord> {
    return request<NotificationRecord>(`/notifications/${notificationId}/read`, {
      method: 'PATCH',
    });
  },
  markAllRead(): Promise<{ updated_count: number }> {
    return request<{ updated_count: number }>('/notifications/read-all', {
      method: 'PATCH',
    });
  },
};
