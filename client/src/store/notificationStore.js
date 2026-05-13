import { create } from 'zustand';

import { notificationApi } from '../api/notification.api.js';

const MAX_KEPT = 50;

export const useNotificationStore = create((set, get) => ({
  items: [],
  unreadCount: 0,
  isLoading: false,

  fetch: async () => {
    set({ isLoading: true });
    try {
      const [list, count] = await Promise.all([
        notificationApi.list({ limit: 30 }),
        notificationApi.unreadCount(),
      ]);
      set({
        items: list.data?.items ?? [],
        unreadCount: count.data?.count ?? 0,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  addRealtime: (notification) =>
    set((s) => {
      // Dedupe by id (server may emit + REST refetch overlap)
      if (s.items.find((i) => i._id === notification._id)) return s;
      return {
        items: [notification, ...s.items].slice(0, MAX_KEPT),
        unreadCount: s.unreadCount + (notification.isRead ? 0 : 1),
      };
    }),

  setUnreadCount: (count) => set({ unreadCount: count }),

  markRead: async (id) => {
    const prev = get().items;
    const target = prev.find((i) => i._id === id);
    if (!target || target.isRead) return;
    set((s) => ({
      items: s.items.map((i) => (i._id === id ? { ...i, isRead: true } : i)),
      unreadCount: Math.max(0, s.unreadCount - 1),
    }));
    try {
      await notificationApi.markRead(id);
    } catch {
      set({ items: prev });
    }
  },

  markAllRead: async () => {
    const prev = get().items;
    set((s) => ({
      items: s.items.map((i) => ({ ...i, isRead: true })),
      unreadCount: 0,
    }));
    try {
      await notificationApi.markAllRead();
    } catch {
      set({ items: prev });
    }
  },

  remove: async (id) => {
    const prev = get().items;
    set((s) => ({
      items: s.items.filter((i) => i._id !== id),
      unreadCount: prev.find((i) => i._id === id && !i.isRead) ? Math.max(0, s.unreadCount - 1) : s.unreadCount,
    }));
    try {
      await notificationApi.remove(id);
    } catch {
      set({ items: prev });
    }
  },

  reset: () => set({ items: [], unreadCount: 0 }),
}));
