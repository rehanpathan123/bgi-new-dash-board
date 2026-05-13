import mongoose from 'mongoose';

import { paginatePlugin } from './plugins/paginate.plugin.js';
import { softDeletePlugin } from './plugins/softDelete.plugin.js';

const { Schema, Types } = mongoose;

const subRatingSchema = new Schema(
  {
    responsiveness: { type: Number, min: 1, max: 5 },
    politeness: { type: Number, min: 1, max: 5 },
    resolutionQuality: { type: Number, min: 1, max: 5 },
    communication: { type: Number, min: 1, max: 5 },
  },
  { _id: false },
);

const feedbackSchema = new Schema(
  {
    complaint: { type: Types.ObjectId, ref: 'Complaint', required: true, index: true },
    user: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    department: { type: Types.ObjectId, ref: 'Department', index: true },

    rating: { type: Number, required: true, min: 1, max: 5, index: true },
    subRatings: subRatingSchema,

    comment: { type: String, maxlength: 2000, trim: true },

    sentiment: { type: String, enum: ['positive', 'neutral', 'negative'] },
    isPublic: { type: Boolean, default: true, index: true },

    submittedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// ----- Indexes -----
// One feedback per (complaint, user) pair
feedbackSchema.index({ complaint: 1, user: 1 }, { unique: true });
feedbackSchema.index({ department: 1, rating: -1, createdAt: -1 });
feedbackSchema.index({ createdAt: -1 });

// ----- Statics -----
feedbackSchema.statics.averageForDepartment = function averageForDepartment(departmentId) {
  return this.aggregate([
    { $match: { department: new mongoose.Types.ObjectId(departmentId) } },
    {
      $group: {
        _id: '$department',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
        avgResponsiveness: { $avg: '$subRatings.responsiveness' },
        avgPoliteness: { $avg: '$subRatings.politeness' },
        avgResolutionQuality: { $avg: '$subRatings.resolutionQuality' },
        avgCommunication: { $avg: '$subRatings.communication' },
      },
    },
  ]);
};

feedbackSchema.statics.averageForComplaint = function averageForComplaint(complaintId) {
  return this.aggregate([
    { $match: { complaint: new mongoose.Types.ObjectId(complaintId) } },
    { $group: { _id: '$complaint', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
};

// ----- Plugins -----
feedbackSchema.plugin(softDeletePlugin);
feedbackSchema.plugin(paginatePlugin);

export const Feedback = mongoose.model('Feedback', feedbackSchema);
