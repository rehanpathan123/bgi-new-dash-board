import mongoose from 'mongoose';

import { paginatePlugin } from './plugins/paginate.plugin.js';

const { Schema, Types } = mongoose;

export const ACTIVITY_ACTIONS = Object.freeze({
  // Auth
  USER_REGISTERED: 'user.registered',
  USER_LOGIN: 'user.login',
  USER_LOGOUT: 'user.logout',
  USER_PASSWORD_CHANGED: 'user.password_changed',

  // Complaint
  COMPLAINT_CREATED: 'complaint.created',
  COMPLAINT_UPDATED: 'complaint.updated',
  COMPLAINT_STATUS_CHANGED: 'complaint.status_changed',
  COMPLAINT_ASSIGNED: 'complaint.assigned',
  COMPLAINT_ESCALATED: 'complaint.escalated',
  COMPLAINT_RESOLVED: 'complaint.resolved',
  COMPLAINT_DELETED: 'complaint.deleted',

  // Admin
  DEPARTMENT_CREATED: 'department.created',
  DEPARTMENT_UPDATED: 'department.updated',
  ROLE_CHANGED: 'user.role_changed',
});

export const ENTITY_KINDS = Object.freeze([
  'User',
  'Complaint',
  'Department',
  'Notification',
  'Feedback',
  'System',
]);

const activityLogSchema = new Schema(
  {
    actor: { type: Types.ObjectId, ref: 'User', default: null, index: true },
    actorRole: String,

    action: { type: String, required: true, index: true },

    entity: {
      kind: { type: String, enum: ENTITY_KINDS, required: true },
      id: { type: Types.ObjectId, refPath: 'entity.kind' },
    },

    diff: {
      before: { type: Schema.Types.Mixed },
      after: { type: Schema.Types.Mixed },
    },
    metadata: { type: Schema.Types.Mixed, default: {} },

    ip: String,
    userAgent: String,

    success: { type: Boolean, default: true, index: true },
    errorMessage: String,
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // logs are immutable
  },
);

// ----- Indexes -----
activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ 'entity.kind': 1, 'entity.id': 1, createdAt: -1 });
activityLogSchema.index({ actor: 1, createdAt: -1 });
activityLogSchema.index({ action: 1, createdAt: -1 });
// Retention: auto-purge after 180 days. Comment out if you need full audit history.
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 180 });

// ----- Statics -----
activityLogSchema.statics.log = function log({
  actor = null,
  actorRole = null,
  action,
  entity,
  diff = null,
  metadata = {},
  ip,
  userAgent,
  success = true,
  errorMessage = null,
}) {
  return this.create({ actor, actorRole, action, entity, diff, metadata, ip, userAgent, success, errorMessage });
};

activityLogSchema.statics.forEntity = function forEntity(kind, id, { page = 1, limit = 50 } = {}) {
  return this.paginate({
    filter: { 'entity.kind': kind, 'entity.id': id },
    page,
    limit,
    populate: { path: 'actor', select: 'name email role' },
  });
};

// ----- Plugins -----
activityLogSchema.plugin(paginatePlugin); // no soft-delete: logs are append-only

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
