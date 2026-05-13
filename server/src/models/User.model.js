import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

import { ROLES, ROLE_VALUES } from '../constants/roles.js';

import { paginatePlugin } from './plugins/paginate.plugin.js';
import { softDeletePlugin } from './plugins/softDelete.plugin.js';

const { Schema, Types } = mongoose;

const addressSchema = new Schema(
  {
    line1: String,
    line2: String,
    city: String,
    state: String,
    pincode: { type: String, match: [/^\d{4,10}$/, 'Invalid pincode'] },
    country: { type: String, default: 'India' },
    coordinates: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: undefined },
    },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email'],
    },
    phone: { type: String, trim: true, match: [/^[0-9+\-\s()]{7,20}$/, 'Invalid phone'] },
    password: { type: String, required: true, minlength: 8, select: false },

    role: { type: String, enum: ROLE_VALUES, default: ROLES.CITIZEN, index: true },
    department: { type: Types.ObjectId, ref: 'Department', default: null, index: true },

    avatar: { url: String, publicId: String },

    address: addressSchema,
    locale: { type: String, default: 'en-IN' },

    isActive: { type: Boolean, default: true, index: true },
    isVerified: { type: Boolean, default: false },
    verificationToken: { type: String, select: false },
    verificationTokenExpires: { type: Date, select: false },

    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    passwordChangedAt: { type: Date, select: false },

    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockedUntil: { type: Date, default: null, select: false },

    lastLoginAt: Date,
    lastLoginIp: String,

    stats: {
      complaintsCount: { type: Number, default: 0 },
      resolvedCount: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, transform: cleanOutput },
    toObject: { virtuals: true },
  },
);

function cleanOutput(_doc, ret) {
  delete ret.password;
  delete ret.verificationToken;
  delete ret.verificationTokenExpires;
  delete ret.passwordResetToken;
  delete ret.passwordResetExpires;
  delete ret.passwordChangedAt;
  delete ret.failedLoginAttempts;
  delete ret.lockedUntil;
  delete ret.__v;
  return ret;
}

// ----- Indexes -----
userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ 'address.coordinates': '2dsphere' });

// ----- Virtuals -----
userSchema.virtual('complaints', {
  ref: 'Complaint',
  localField: '_id',
  foreignField: 'user',
});

userSchema.virtual('isLocked').get(function getIsLocked() {
  return this.lockedUntil && this.lockedUntil > new Date();
});

// ----- Hooks -----
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) this.passwordChangedAt = new Date();
  return next();
});

// ----- Methods -----
userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.changedPasswordAfter = function changedPasswordAfter(jwtIatSeconds) {
  if (!this.passwordChangedAt) return false;
  return Math.floor(this.passwordChangedAt.getTime() / 1000) > jwtIatSeconds;
};

// ----- Plugins -----
userSchema.plugin(softDeletePlugin);
userSchema.plugin(paginatePlugin);

export const User = mongoose.model('User', userSchema);
