import mongoose from 'mongoose';

import { COMPLAINT_CATEGORIES, PRIORITY_VALUES } from '../constants/complaint.js';

import { paginatePlugin } from './plugins/paginate.plugin.js';
import { softDeletePlugin } from './plugins/softDelete.plugin.js';

const { Schema, Types } = mongoose;

const slaSchema = new Schema(
  {
    priority: { type: String, enum: PRIORITY_VALUES, required: true },
    responseHours: { type: Number, required: true, min: 1 },
    resolutionHours: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const departmentSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, maxlength: 1000 },

    categories: [{ type: String, enum: COMPLAINT_CATEGORIES, index: true }],

    head: { type: Types.ObjectId, ref: 'User', default: null },
    members: [{ type: Types.ObjectId, ref: 'User' }],
    escalationChain: [{ type: Types.ObjectId, ref: 'Department' }],

    contact: {
      email: { type: String, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email'] },
      phone: String,
      address: String,
    },

    sla: [slaSchema],

    workingHours: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '18:00' },
      days: [{ type: Number, min: 0, max: 6 }], // 0 = Sunday
    },

    stats: {
      totalComplaints: { type: Number, default: 0 },
      resolvedComplaints: { type: Number, default: 0 },
      avgResolutionHours: { type: Number, default: 0 },
    },

    isActive: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// ----- Indexes -----
departmentSchema.index({ categories: 1, isActive: 1 });
departmentSchema.index({ name: 'text', description: 'text' });

// ----- Virtuals -----
departmentSchema.virtual('complaints', {
  ref: 'Complaint',
  localField: '_id',
  foreignField: 'department',
});

departmentSchema.virtual('pendingCount', {
  ref: 'Complaint',
  localField: '_id',
  foreignField: 'department',
  count: true,
  match: { status: 'pending' },
});

// ----- Hooks -----
departmentSchema.pre('validate', function generateSlug(next) {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  next();
});

// ----- Plugins -----
departmentSchema.plugin(softDeletePlugin);
departmentSchema.plugin(paginatePlugin);

export const Department = mongoose.model('Department', departmentSchema);
