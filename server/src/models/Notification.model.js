import mongoose from 'mongoose';

import { paginatePlugin } from './plugins/paginate.plugin.js';
import { softDeletePlugin } from './plugins/softDelete.plugin.js';

const { Schema, Types } = mongoose;

export const NOTIFICATION_TYPES = Object.freeze({
  COMPLAINT_CREATED: 'complaint:created',
  COMPLAINT_ASSIGNED: 'complaint:assigned',
  COMPLAINT_STATUS: 'complaint:status_changed',
  COMPLAINT_ESCALATED: 'complaint:escalated',
  COMPLAINT_RESOLVED: 'complaint:resolved',
  FEEDBACK_RECEIVED: 'feedback:received',
  SYSTEM: 'system',
});

export const NOTIFICATION_CHANNELS = Object.freeze({
  IN_APP: 'in_app',
  EMAIL: 'email',
  SMS: 'sms',
  PUSH: 'push',
  WHATSAPP: 'whatsapp',
});

const notificationSchema = new Schema(
  {
    user: { type: Types.ObjectId, ref: 'User', required: true, index: true },

    type: { type: String, enum: Object.values(NOTIFICATION_TYPES), required: true, index: true },
    channel: {
      type: String,
      enum: Object.values(NOTIFICATION_CHANNELS),
      default: NOTIFICATION_CHANNELS.IN_APP,
    },

    title: { type: String, required: true, maxlength: 200 },
    message: { type: String, required: true, maxlength: 2000 },

    relatedTo: {
      kind: { type: String, enum: ['Complaint', 'Department', 'Feedback', 'System'] },
      ref: { type: Types.ObjectId, refPath: 'relatedTo.kind' },
    },

    metadata: { type: Schema.Types.Mixed, default: {} },

    isRead: { type: Boolean, default: false, index: true },
    readAt: Date,

    deliveryStatus: {
      type: String,
      enum: ['pending', 'sent', 'delivered', 'failed'],
      default: 'pending',
    },
    deliveryAttempts: { type: Number, default: 0 },
    lastError: String,

    expiresAt: Date, // optional; TTL index below
  },
  { timestamps: true },
);

// ----- Indexes -----
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ user: 1, type: 1, createdAt: -1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, sparse: true }); // TTL

// ----- Methods -----
notificationSchema.methods.markRead = function markRead() {
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

// ----- Statics -----
notificationSchema.statics.unreadCount = function unreadCount(userId) {
  return this.countDocuments({ user: userId, isRead: false });
};

notificationSchema.statics.markAllRead = function markAllRead(userId) {
  return this.updateMany(
    { user: userId, isRead: false },
    { $set: { isRead: true, readAt: new Date() } },
  );
};

// ----- Plugins -----
notificationSchema.plugin(softDeletePlugin);
notificationSchema.plugin(paginatePlugin);

export const Notification = mongoose.model('Notification', notificationSchema);
