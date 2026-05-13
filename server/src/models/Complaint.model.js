import mongoose from 'mongoose';

import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITY,
  COMPLAINT_STATUS,
  PRIORITY_VALUES,
  STATUS_VALUES,
} from '../constants/complaint.js';

import { paginatePlugin } from './plugins/paginate.plugin.js';
import { softDeletePlugin } from './plugins/softDelete.plugin.js';

const { Schema, Types } = mongoose;

// ---------- Sub-schemas ----------

const mediaSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    type: { type: String, enum: ['image', 'video', 'audio', 'raw'], default: 'image' },
    mimeType: String,
    sizeBytes: Number,
    width: Number,
    height: Number,
    durationSec: Number,
    thumbnailUrl: String,
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const statusHistorySchema = new Schema(
  {
    status: { type: String, enum: STATUS_VALUES, required: true },
    note: { type: String, maxlength: 1000 },
    changedBy: { type: Types.ObjectId, ref: 'User' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const aiMetaSchema = new Schema(
  {
    classification: { type: String, index: true },
    confidence: { type: Number, min: 0, max: 1 },
    sentiment: { type: String, enum: ['positive', 'neutral', 'negative'] },
    detectedLanguage: { type: String, default: 'en' },
    keywords: [{ type: String }],
    dedupeHash: { type: String, index: true }, // simhash / fingerprint of normalized text
    duplicateOf: { type: Types.ObjectId, ref: 'Complaint', default: null, index: true },
    duplicateScore: { type: Number, min: 0, max: 1 },
    spamScore: { type: Number, min: 0, max: 1, default: 0 },
    model: String,
    modelVersion: String,
    processedAt: Date,
  },
  { _id: false },
);

const locationSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: {
      type: [Number], // [lng, lat]
      validate: {
        validator: (v) =>
          !v ||
          (Array.isArray(v) &&
            v.length === 2 &&
            v[0] >= -180 &&
            v[0] <= 180 &&
            v[1] >= -90 &&
            v[1] <= 90),
        message: 'Invalid coordinates [lng, lat]',
      },
    },
    address: { type: String, maxlength: 500 },
    city: String,
    state: String,
    pincode: String,
    landmark: String,
  },
  { _id: false },
);

// ---------- Counter (for human-readable tracking IDs) ----------

const counterSchema = new Schema({
  _id: String,
  seq: { type: Number, default: 0 },
});
const Counter = mongoose.models.Counter ?? mongoose.model('Counter', counterSchema);

const nextSequence = async (key) => {
  const doc = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  return doc.seq;
};

// ---------- Complaint schema ----------

const complaintSchema = new Schema(
  {
    trackingId: { type: String, unique: true, index: true }, // GRV-2026-000123

    user: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    isAnonymous: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: true, index: true },

    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 200 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },

    category: {
      type: String,
      enum: COMPLAINT_CATEGORIES,
      default: 'other',
      index: true,
    },
    tags: [{ type: String, lowercase: true, trim: true }],

    department: { type: Types.ObjectId, ref: 'Department', default: null, index: true },
    assignedTo: { type: Types.ObjectId, ref: 'User', default: null, index: true },

    priority: {
      type: String,
      enum: PRIORITY_VALUES,
      default: COMPLAINT_PRIORITY.MEDIUM,
      index: true,
    },
    status: {
      type: String,
      enum: STATUS_VALUES,
      default: COMPLAINT_STATUS.PENDING,
      index: true,
    },

    location: locationSchema,
    media: [mediaSchema],

    ai: aiMetaSchema,

    history: [statusHistorySchema],

    upvotes: { type: Number, default: 0, index: true },
    supporters: [{ type: Types.ObjectId, ref: 'User' }],

    // SLA tracking
    sla: {
      respondBy: Date,
      resolveBy: Date,
      respondedAt: Date,
      breached: { type: Boolean, default: false, index: true },
    },

    // Lifecycle dates
    submittedAt: { type: Date, default: Date.now },
    acknowledgedAt: Date,
    resolvedAt: Date,
    closedAt: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// ---------- Indexes ----------

// Geo
complaintSchema.index({ location: '2dsphere' });

// Common list queries
complaintSchema.index({ status: 1, priority: 1, createdAt: -1 });
complaintSchema.index({ department: 1, status: 1, createdAt: -1 });
complaintSchema.index({ user: 1, createdAt: -1 });
complaintSchema.index({ category: 1, createdAt: -1 });

// Full-text search
complaintSchema.index(
  { title: 'text', description: 'text', tags: 'text' },
  { weights: { title: 5, tags: 3, description: 1 }, name: 'ComplaintTextIndex' },
);

// ---------- Virtuals ----------

complaintSchema.virtual('feedbacks', {
  ref: 'Feedback',
  localField: '_id',
  foreignField: 'complaint',
});

complaintSchema.virtual('age').get(function getAge() {
  return Date.now() - new Date(this.submittedAt ?? this.createdAt).getTime();
});

// ---------- Hooks ----------

complaintSchema.pre('validate', async function assignTrackingId(next) {
  if (this.trackingId) return next();
  const year = new Date().getFullYear();
  const seq = await nextSequence(`complaint:${year}`);
  this.trackingId = `GRV-${year}-${String(seq).padStart(6, '0')}`;
  return next();
});

complaintSchema.pre('save', function trackStatusChange(next) {
  if (this.isNew) return next();
  if (this.isModified('status')) {
    this.history.push({ status: this.status, changedAt: new Date() });
    if (this.status === 'resolved' && !this.resolvedAt) this.resolvedAt = new Date();
    if (this.status === 'rejected' && !this.closedAt) this.closedAt = new Date();
  }
  return next();
});

// ---------- Statics: aggregation helpers ----------

complaintSchema.statics.statsByStatus = function statsByStatus(match = {}) {
  return this.aggregate([
    { $match: match },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
};

complaintSchema.statics.statsByCategory = function statsByCategory(match = {}) {
  return this.aggregate([
    { $match: match },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
};

complaintSchema.statics.avgResolutionHoursByDepartment = function avgResolutionHoursByDepartment() {
  return this.aggregate([
    { $match: { status: 'resolved', resolvedAt: { $ne: null } } },
    {
      $project: {
        department: 1,
        hours: { $divide: [{ $subtract: ['$resolvedAt', '$submittedAt'] }, 1000 * 60 * 60] },
      },
    },
    { $group: { _id: '$department', avgHours: { $avg: '$hours' }, count: { $sum: 1 } } },
  ]);
};

complaintSchema.statics.findNearby = function findNearby({ lng, lat, maxMeters = 500, filter = {} }) {
  return this.find({
    ...filter,
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: maxMeters,
      },
    },
  });
};

// ---------- Plugins ----------

complaintSchema.plugin(softDeletePlugin);
complaintSchema.plugin(paginatePlugin);

export const Complaint = mongoose.model('Complaint', complaintSchema);
