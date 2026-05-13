export const SOCKET_EVENTS = Object.freeze({
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',

  // Complaint lifecycle
  COMPLAINT_CREATED: 'complaint:created',
  COMPLAINT_UPDATED: 'complaint:updated',
  COMPLAINT_STATUS_CHANGED: 'complaint:status_changed',
  COMPLAINT_ASSIGNED: 'complaint:assigned',
  COMPLAINT_ESCALATED: 'complaint:escalated',

  // Notification fanout
  NOTIFICATION_NEW: 'notification:new',
  NOTIFICATION_READ: 'notification:read',
  NOTIFICATION_READ_ALL: 'notification:read_all',

  // Admin / dashboard
  DASHBOARD_UPDATE: 'dashboard:update',
  ADMIN_ALERT: 'admin:alert',

  // Client → server
  CLIENT_JOIN_DEPARTMENT: 'department:join',
  CLIENT_MARK_READ: 'notification:mark_read',
});

export const SOCKET_ROOMS = Object.freeze({
  user: (userId) => `user:${userId}`,
  department: (deptId) => `department:${deptId}`,
  admins: 'role:admins',
});
