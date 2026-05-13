import Joi from 'joi';

import {
  COMPLAINT_CATEGORIES,
  PRIORITY_VALUES,
  STATUS_VALUES,
} from '../constants/complaint.js';

const objectId = Joi.string()
  .pattern(/^[a-f\d]{24}$/i)
  .messages({ 'string.pattern.base': 'Invalid id format' });

const locationSchema = Joi.object({
  coordinates: Joi.array().items(Joi.number()).length(2).required(),
  address: Joi.string().max(500).optional(),
  city: Joi.string().max(120).optional(),
  state: Joi.string().max(120).optional(),
  pincode: Joi.string().max(20).optional(),
  landmark: Joi.string().max(200).optional(),
});

export const createComplaintSchema = Joi.object({
  title: Joi.string().min(5).max(200).required(),
  description: Joi.string().min(10).max(5000).required(),
  category: Joi.string().valid(...COMPLAINT_CATEGORIES).optional(),
  priority: Joi.string().valid(...PRIORITY_VALUES).optional(),
  tags: Joi.array().items(Joi.string().max(40)).max(10).optional(),
  isAnonymous: Joi.boolean().optional(),
  isPublic: Joi.boolean().optional(),
  location: locationSchema.optional(),
});

export const updateComplaintSchema = Joi.object({
  title: Joi.string().min(5).max(200).optional(),
  description: Joi.string().min(10).max(5000).optional(),
  category: Joi.string().valid(...COMPLAINT_CATEGORIES).optional(),
  priority: Joi.string().valid(...PRIORITY_VALUES).optional(),
  tags: Joi.array().items(Joi.string().max(40)).max(10).optional(),
  isPublic: Joi.boolean().optional(),
  location: locationSchema.optional(),
}).min(1);

export const updateStatusSchema = Joi.object({
  status: Joi.string().valid(...STATUS_VALUES).required(),
  note: Joi.string().max(1000).optional(),
});

export const assignSchema = Joi.object({
  department: objectId.optional(),
  assignedTo: objectId.optional(),
  note: Joi.string().max(1000).optional(),
}).or('department', 'assignedTo');

export const escalateSchema = Joi.object({
  note: Joi.string().max(1000).required(),
  toDepartment: objectId.optional(),
});

export const listComplaintsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),

  status: Joi.string().valid(...STATUS_VALUES).optional(),
  category: Joi.string().valid(...COMPLAINT_CATEGORIES).optional(),
  priority: Joi.string().valid(...PRIORITY_VALUES).optional(),
  department: objectId.optional(),
  user: objectId.optional(),
  assignedTo: objectId.optional(),

  q: Joi.string().max(200).optional(),

  dateFrom: Joi.date().iso().optional(),
  dateTo: Joi.date().iso().optional(),

  // Geo near filter
  lng: Joi.number().min(-180).max(180).optional(),
  lat: Joi.number().min(-90).max(90).optional(),
  radiusMeters: Joi.number().integer().min(50).max(50000).default(1000),

  // Sorting
  sort: Joi.string()
    .valid('newest', 'oldest', 'priority', 'upvotes', 'relevance')
    .default('newest'),

  mine: Joi.boolean().optional(),
});

export const searchSchema = Joi.object({
  q: Joi.string().min(2).max(200).required(),
  limit: Joi.number().integer().min(1).max(50).default(20),
});
