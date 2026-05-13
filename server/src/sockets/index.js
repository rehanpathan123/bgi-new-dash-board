import { Server } from 'socket.io';

import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { SOCKET_EVENTS, SOCKET_ROOMS } from '../constants/events.js';
import { Notification } from '../models/Notification.model.js';
import { verifyAccessToken } from '../utils/jwt.js';

export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: env.corsOrigin, credentials: true },
  });

  // ----- Auth handshake -----
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ?? socket.handshake.headers.authorization?.slice(7);
      if (!token) return next(new Error('Authentication required'));
      const decoded = verifyAccessToken(token);
      socket.user = { id: decoded.sub, role: decoded.role };
      return next();
    } catch (err) {
      return next(new Error(`Auth failed: ${err.message}`));
    }
  });

  io.on(SOCKET_EVENTS.CONNECTION, (socket) => {
    const { id, role } = socket.user;

    // Auto-join personal + role rooms
    socket.join(SOCKET_ROOMS.user(id));
    if (role === 'admin' || role === 'super_admin') socket.join(SOCKET_ROOMS.admins);

    logger.info(`Socket connected: ${socket.id} (user=${id}, role=${role})`);

    // Send the current unread count on connect so the bell badge appears immediately
    Notification.unreadCount(id)
      .then((count) => socket.emit('notifications:unread_count', { count }))
      .catch(() => null);

    // Department subscription (admins viewing a department feed)
    socket.on(SOCKET_EVENTS.CLIENT_JOIN_DEPARTMENT, (deptId) => {
      if (deptId) socket.join(SOCKET_ROOMS.department(deptId));
    });

    // Mark notification read from socket (optional alternative to REST)
    socket.on(SOCKET_EVENTS.CLIENT_MARK_READ, async ({ id: notificationId } = {}) => {
      if (!notificationId) return;
      try {
        const notification = await Notification.findOne({ _id: notificationId, user: id });
        if (notification && !notification.isRead) {
          await notification.markRead();
          io.to(SOCKET_ROOMS.user(id)).emit(SOCKET_EVENTS.NOTIFICATION_READ, { id: notificationId });
        }
      } catch (err) {
        logger.warn(`[socket] mark_read failed: ${err.message}`);
      }
    });

    socket.on(SOCKET_EVENTS.DISCONNECT, () => logger.info(`Socket disconnected: ${socket.id}`));
  });

  return io;
};
