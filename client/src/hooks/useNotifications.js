import { useEffect } from 'react';

import { connectSocket, getSocket } from '../lib/socket.js';
import { useAuthStore } from '../store/authStore.js';
import { useNotificationStore } from '../store/notificationStore.js';

/**
 * Bootstraps the notification feed:
 *  1. Initial fetch from REST
 *  2. Live updates via Socket.io (`notification:new`)
 *  3. Server-side mark-read fan-out (`notification:read`, `notification:read_all`)
 *  4. Boot-time unread count emitted by the server on connect
 *
 * Call once at the app root (already wired in MainLayout via NotificationBell).
 */
export const useNotifications = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const fetch = useNotificationStore((s) => s.fetch);
  const addRealtime = useNotificationStore((s) => s.addRealtime);
  const setUnreadCount = useNotificationStore((s) => s.setUnreadCount);
  const reset = useNotificationStore((s) => s.reset);

  useEffect(() => {
    if (!isAuthenticated) {
      reset();
      return undefined;
    }

    fetch();
    const socket = getSocket() ?? connectSocket();
    if (!socket) return undefined;

    const onNew = (n) => addRealtime(n);
    const onRead = ({ id }) =>
      useNotificationStore.setState((s) => ({
        items: s.items.map((i) => (i._id === id && !i.isRead ? { ...i, isRead: true } : i)),
        unreadCount: Math.max(0, s.unreadCount - 1),
      }));
    const onReadAll = () =>
      useNotificationStore.setState((s) => ({
        items: s.items.map((i) => ({ ...i, isRead: true })),
        unreadCount: 0,
      }));
    const onBootCount = ({ count }) => setUnreadCount(count);

    socket.on('notification:new', onNew);
    socket.on('notification:read', onRead);
    socket.on('notification:read_all', onReadAll);
    socket.on('notifications:unread_count', onBootCount);

    return () => {
      socket.off('notification:new', onNew);
      socket.off('notification:read', onRead);
      socket.off('notification:read_all', onReadAll);
      socket.off('notifications:unread_count', onBootCount);
    };
  }, [isAuthenticated, fetch, addRealtime, setUnreadCount, reset]);
};
