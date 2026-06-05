import { create } from 'zustand';
import type { Notification, NotificationType } from '@/types';
import { api, type ApiNotification } from '@/api';

function mapApiNotification(n: ApiNotification): Notification {
  return {
    id: n.id,
    userId: n.userId,
    type: n.type as NotificationType,
    title: n.title,
    content: n.content,
    relatedId: n.relatedId || undefined,
    read: n.read,
    createdAt: n.createdAt,
  };
}

interface NotificationState {
  notifications: Notification[];
  loading: boolean;
  fetchNotifications: (userId: string) => Promise<void>;
  getNotifications: (userId: string) => Notification[];
  getUnreadCount: (userId: string) => number;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: (userId: string) => Promise<void>;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  loading: false,

  fetchNotifications: async (userId) => {
    set({ loading: true });
    try {
      const data = await api.notifications.listByUser(userId);
      set({ notifications: data.map(mapApiNotification), loading: false });
    } catch {
      set({ loading: false });
    }
  },

  getNotifications: (userId) =>
    get()
      .notifications.filter((n) => n.userId === userId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),

  getUnreadCount: (userId) =>
    get().notifications.filter((n) => n.userId === userId && !n.read).length,

  markAsRead: async (id) => {
    try {
      await api.notifications.markAsRead(id);
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
      }));
    } catch { /* ignore */ }
  },

  markAllAsRead: async (userId) => {
    try {
      await api.notifications.markAllAsRead(userId);
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.userId === userId ? { ...n, read: true } : n
        ),
      }));
    } catch { /* ignore */ }
  },

  addNotification: async (notification) => {
    try {
      const created = await api.notifications.create({
        user_id: notification.userId,
        type: notification.type,
        title: notification.title,
        content: notification.content,
        related_id: notification.relatedId,
      });
      set((state) => ({
        notifications: [mapApiNotification(created), ...state.notifications]
      }));
    } catch {
      const fallback: Notification = {
        ...notification,
        id: `n${Date.now()}`,
        createdAt: new Date().toISOString(),
        read: false,
      };
      set((state) => ({
        notifications: [fallback, ...state.notifications]
      }));
    }
  },
}));