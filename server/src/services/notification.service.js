import { logger } from '../config/logger.js';
import { SOCKET_EVENTS, SOCKET_ROOMS } from '../constants/events.js';
import { Notification, NOTIFICATION_TYPES } from '../models/Notification.model.js';
import { ApiError } from '../utils/ApiError.js';

// ---------- Templates ----------
// Each lifecycle event maps to a (title, message) pair. Keep them user-facing and short.

const TEMPLATES = {
  [NOTIFICATION_TYPES.COMPLAINT_CREATED]: (c) => ({
    title: 'Complaint received',
    message: `Your complaint "${c.title}" was received (${c.trackingId}). We'll keep you posted.`,
  }),
  [NOTIFICATION_TYPES.COMPLAINT_ASSIGNED]: (c) => ({
    title: 'Complaint assigned',
    message: `${c.trackingId} has been assigned${c.department?.name ? ` to ${c.department.name}` : ''}.`,
  }),
  [NOTIFICATION_TYPES.COMPLAINT_STATUS]: (c, extra = {}) => ({
    title: 'Status updated',
    message: `${c.trackingId} is now ${String(extra.to ?? c.status).replace('_', ' ')}.${
      extra.note ? ` Note: ${extra.note}` : ''
    }`,
  }),
  [NOTIFICATION_TYPES.COMPLAINT_ESCALATED]: (c, extra = {}) => ({
    title: 'Complaint escalated',
    message: `${c.trackingId} has been escalated.${extra.note ? ` ${extra.note}` : ''}`,
  }),
  [NOTIFICATION_TYPES.COMPLAINT_RESOLVED]: (c) => ({
    title: 'Complaint resolved',
    message: `${c.trackingId} has been resolved. We'd love your feedback!`,
  }),
};

const renderTemplate = (type, complaint, extra) => {
  const fn = TEMPLATES[type];
  if (fn) return fn(complaint, extra);
  return { title: 'Notification', message: 'You have a new update.' };
};

// ---------- Core fan-out helpers ----------

/** Persist + emit a single notification to one user. */
export const notifyUser = async ({ userId, type, complaint, extra = {}, io, metadata = {} }) => {
  if (!userId) return null;
  try {
    const { title, message } = renderTemplate(type, complaint, extra);
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      relatedTo: complaint ? { kind: 'Complaint', ref: complaint._id } : undefined,
      metadata,
    });

    io?.to(SOCKET_ROOMS.user(userId.toString())).emit(SOCKET_EVENTS.NOTIFICATION_NEW, notification);
    return notification;
  } catch (err) {
    logger.error(`[notify] failed: ${err.message}`);
    return null;
  }
};

/** Real-time-only alert to all admins (doesn't persist — avoids fanning out N writes). */
export const broadcastAdminAlert = (io, payload) => {
  io?.to(SOCKET_ROOMS.admins).emit(SOCKET_EVENTS.ADMIN_ALERT, payload);
};

/** Tell admin dashboards their cached stats may be stale. They refetch on receipt. */
export const broadcastDashboardUpdate = (io, payload = {}) => {
  io?.to(SOCKET_ROOMS.admins).emit(SOCKET_EVENTS.DASHBOARD_UPDATE, {
    at: new Date().toISOString(),
    ...payload,
  });
};

/** Tell everyone subscribed to a complaint that something changed. Useful when admins are
 *  viewing the detail page together. */
export const broadcastComplaintUpdate = (io, complaint, event = SOCKET_EVENTS.COMPLAINT_UPDATED) => {
  if (!io || !complaint) return;
  io.to(SOCKET_ROOMS.user(complaint.user.toString())).emit(event, complaint);
  if (complaint.department) {
    io.to(SOCKET_ROOMS.department(complaint.department.toString())).emit(event, complaint);
  }
  io.to(SOCKET_ROOMS.admins).emit(event, complaint);
};

// ---------- REST-facing CRUD ----------

export const listNotifications = async ({ user, page = 1, limit = 20, unreadOnly = false }) => {
  const filter = { user: user._id };
  if (unreadOnly) filter.isRead = false;
  return Notification.paginate({
    filter,
    page,
    limit,
    sort: { createdAt: -1 },
    lean: true,
  });
};

export const getUnreadCount = (userId) => Notification.unreadCount(userId);

export const markRead = async ({ id, user, io }) => {
  const notification = await Notification.findOne({ _id: id, user: user._id });
  if (!notification) throw ApiError.notFound('Notification not found');
  if (notification.isRead) return notification;
  await notification.markRead();
  io?.to(SOCKET_ROOMS.user(user._id.toString())).emit(SOCKET_EVENTS.NOTIFICATION_READ, { id });
  return notification;
};

export const markAllRead = async ({ user, io }) => {
  const result = await Notification.markAllRead(user._id);
  io?.to(SOCKET_ROOMS.user(user._id.toString())).emit(SOCKET_EVENTS.NOTIFICATION_READ_ALL, {});
  return { updated: result.modifiedCount };
};

export const removeNotification = async ({ id, user }) => {
  const notification = await Notification.findOne({ _id: id, user: user._id });
  if (!notification) throw ApiError.notFound('Notification not found');
  await notification.softDelete(user._id);
  return { ok: true };
};
