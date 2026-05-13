import { COMPLAINT_STATUS } from '../constants/complaint.js';
import { SOCKET_EVENTS, SOCKET_ROOMS } from '../constants/events.js';
import { ROLES } from '../constants/roles.js';
import { canTransition, STATUS_TRANSITIONS } from '../constants/transitions.js';
import { ACTIVITY_ACTIONS, ActivityLog } from '../models/ActivityLog.model.js';
import { Complaint } from '../models/Complaint.model.js';
import { Department } from '../models/Department.model.js';
import { ApiError } from '../utils/ApiError.js';
import { uploadBufferToCloudinary } from '../utils/uploadToCloudinary.js';

import { classifyComplaint, computeDedupeHash } from './ai.service.js';
import {
  broadcastAdminAlert,
  broadcastDashboardUpdate,
  notifyUser,
} from './notification.service.js';
import { NOTIFICATION_TYPES } from '../models/Notification.model.js';

// ---------- Helpers ----------

const inferMediaType = (mime = '') => {
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  return 'raw';
};

const isOwner = (complaint, user) => complaint.user.toString() === user._id.toString();
const isAdmin = (user) => user.role === ROLES.ADMIN || user.role === ROLES.SUPER_ADMIN;

const audit = (action, { actor, entityId, diff, metadata, req, success = true }) =>
  ActivityLog.log({
    actor: actor?._id,
    actorRole: actor?.role,
    action,
    entity: { kind: 'Complaint', id: entityId },
    diff,
    metadata,
    ip: req?.ip,
    userAgent: req?.get?.('user-agent'),
    success,
  }).catch(() => null); // never let audit failures break the request

const emit = (io, room, event, payload) => io?.to(room).emit(event, payload);

const uploadMedia = async (files, userId) => {
  if (!files?.length) return [];
  return Promise.all(
    files.map(async (file) => {
      const result = await uploadBufferToCloudinary(file.buffer, {
        resource_type: 'auto',
        folder: `grievance/complaints/${userId}`,
      });
      return {
        url: result.secure_url,
        publicId: result.public_id,
        type: inferMediaType(file.mimetype),
        mimeType: file.mimetype,
        sizeBytes: file.size,
        width: result.width,
        height: result.height,
        durationSec: result.duration,
      };
    }),
  );
};

// ---------- Duplicate detection ----------

const DUPLICATE_WINDOW_DAYS = 7;
const DUPLICATE_RADIUS_METERS = 500;

export const findDuplicatesFor = async (complaint) => {
  const since = new Date(Date.now() - DUPLICATE_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const baseQuery = {
    _id: { $ne: complaint._id },
    createdAt: { $gte: since },
    status: { $ne: COMPLAINT_STATUS.REJECTED },
  };

  // 1) Hash match
  const hashMatch = complaint.ai?.dedupeHash
    ? await Complaint.find({ ...baseQuery, 'ai.dedupeHash': complaint.ai.dedupeHash })
        .limit(10)
        .select('trackingId title status priority createdAt location')
        .lean()
    : [];

  // 2) Geo proximity match (same category, nearby)
  const coords = complaint.location?.coordinates;
  let geoMatch = [];
  if (Array.isArray(coords) && coords.length === 2 && coords[0] && coords[1]) {
    geoMatch = await Complaint.find({
      ...baseQuery,
      category: complaint.category,
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: coords },
          $maxDistance: DUPLICATE_RADIUS_METERS,
        },
      },
    })
      .limit(10)
      .select('trackingId title status priority createdAt location')
      .lean();
  }

  // De-duplicate by id
  const seen = new Set();
  return [...hashMatch, ...geoMatch].filter((c) => {
    const id = c._id.toString();
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
};

// ---------- Create ----------

export const createComplaint = async ({ user, payload, files = [], io, req }) => {
  const ai = await classifyComplaint(payload);

  const finalCategory = payload.category ?? ai.category;
  const department = await Department.findOne({ categories: finalCategory, isActive: true });
  const media = await uploadMedia(files, user._id);

  let complaint = await Complaint.create({
    user: user._id,
    title: payload.title,
    description: payload.description,
    category: finalCategory,
    tags: payload.tags ?? [],
    priority: payload.priority ?? ai.priority,
    department: department?._id ?? null,
    location: payload.location ?? undefined,
    isAnonymous: payload.isAnonymous ?? false,
    isPublic: payload.isPublic ?? true,
    media,
    ai: { ...ai, category: finalCategory },
    history: [
      { status: COMPLAINT_STATUS.PENDING, changedBy: user._id, note: 'Complaint submitted' },
    ],
  });

  // Duplicate detection — flag but don't reject
  const duplicates = await findDuplicatesFor(complaint);
  if (duplicates.length) {
    complaint.ai.duplicateOf = duplicates[0]._id;
    complaint.ai.duplicateScore = 0.9;
    await complaint.save();
  }

  audit(ACTIVITY_ACTIONS.COMPLAINT_CREATED, {
    actor: user,
    entityId: complaint._id,
    metadata: { trackingId: complaint.trackingId, possibleDuplicates: duplicates.length },
    req,
  });

  emit(io, SOCKET_ROOMS.user(user._id.toString()), SOCKET_EVENTS.COMPLAINT_CREATED, complaint);
  if (department) {
    emit(io, SOCKET_ROOMS.department(department._id.toString()), SOCKET_EVENTS.COMPLAINT_CREATED, complaint);
  }
  emit(io, SOCKET_ROOMS.admins, SOCKET_EVENTS.COMPLAINT_CREATED, complaint);

  // Notifications: confirm to citizen, alert admins, refresh dashboards
  await notifyUser({
    userId: complaint.user,
    type: NOTIFICATION_TYPES.COMPLAINT_CREATED,
    complaint,
    io,
  });
  if (complaint.priority === 'high') {
    broadcastAdminAlert(io, {
      severity: 'high',
      complaintId: complaint._id,
      trackingId: complaint.trackingId,
      category: complaint.category,
      title: complaint.title,
    });
  }
  broadcastDashboardUpdate(io, { reason: 'complaint_created' });

  return { complaint, duplicates };
};

// ---------- Read ----------

export const listComplaints = async ({ filter = {}, user }) => {
  const {
    page = 1, limit = 20, sort = 'newest',
    status, category, priority, department, user: userId, assignedTo,
    q, dateFrom, dateTo, lng, lat, radiusMeters, mine,
  } = filter;

  const query = {};

  if (status) query.status = status;
  if (category) query.category = category;
  if (priority) query.priority = priority;
  if (department) query.department = department;
  if (assignedTo) query.assignedTo = assignedTo;
  if (userId) query.user = userId;
  if (mine && user) query.user = user._id;

  // Citizens only see their own + public complaints
  if (user && !isAdmin(user) && !mine) {
    query.$or = [{ user: user._id }, { isPublic: true }];
  }

  if (dateFrom || dateTo) {
    query.createdAt = {};
    if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
    if (dateTo) query.createdAt.$lte = new Date(dateTo);
  }

  if (q) query.$text = { $search: q };

  if (lng != null && lat != null) {
    query.location = {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radiusMeters,
      },
    };
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    priority: { priority: -1, createdAt: -1 },
    upvotes: { upvotes: -1, createdAt: -1 },
    relevance: q ? { score: { $meta: 'textScore' } } : { createdAt: -1 },
  };

  return Complaint.paginate({
    filter: query,
    page,
    limit,
    sort: sortMap[sort],
    populate: [
      { path: 'user', select: 'name email avatar' },
      { path: 'department', select: 'name slug' },
      { path: 'assignedTo', select: 'name email' },
    ],
    select: q ? { score: { $meta: 'textScore' } } : null,
  });
};

export const getComplaintById = async (id, user) => {
  const complaint = await Complaint.findById(id)
    .populate('user', 'name email avatar')
    .populate('department', 'name slug')
    .populate('assignedTo', 'name email')
    .populate('history.changedBy', 'name role');

  if (!complaint) throw ApiError.notFound('Complaint not found');

  // Privacy guard
  if (user && !isAdmin(user) && !isOwner(complaint, user) && !complaint.isPublic) {
    throw ApiError.forbidden('You cannot view this complaint');
  }
  return complaint;
};

export const searchComplaints = async ({ q, limit = 20, user }) => {
  const baseFilter = isAdmin(user) ? {} : { $or: [{ user: user._id }, { isPublic: true }] };
  return Complaint.find({ ...baseFilter, $text: { $search: q } }, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit)
    .populate('department', 'name slug')
    .lean();
};

// ---------- Update ----------

export const updateComplaint = async ({ id, user, payload, req }) => {
  const complaint = await Complaint.findById(id);
  if (!complaint) throw ApiError.notFound('Complaint not found');

  if (!isAdmin(user) && !isOwner(complaint, user)) {
    throw ApiError.forbidden('You cannot edit this complaint');
  }

  // Citizens can only edit while pending
  if (!isAdmin(user) && complaint.status !== COMPLAINT_STATUS.PENDING) {
    throw ApiError.forbidden('Complaint can only be edited while pending');
  }

  const editable = ['title', 'description', 'category', 'priority', 'tags', 'isPublic', 'location'];
  const before = {};
  const after = {};
  editable.forEach((key) => {
    if (payload[key] !== undefined && JSON.stringify(payload[key]) !== JSON.stringify(complaint[key])) {
      before[key] = complaint[key];
      after[key] = payload[key];
      complaint[key] = payload[key];
    }
  });

  if (after.title || after.description) {
    complaint.ai = complaint.ai ?? {};
    complaint.ai.dedupeHash = computeDedupeHash(complaint.title, complaint.description);
  }

  await complaint.save();

  audit(ACTIVITY_ACTIONS.COMPLAINT_UPDATED, {
    actor: user,
    entityId: complaint._id,
    diff: { before, after },
    req,
  });

  return complaint;
};

// ---------- Status ----------

export const updateComplaintStatus = async ({ id, status, note, user, io, req }) => {
  const complaint = await Complaint.findById(id);
  if (!complaint) throw ApiError.notFound('Complaint not found');

  if (!isAdmin(user)) throw ApiError.forbidden('Only admins can update status');

  const from = complaint.status;
  if (from === status) throw ApiError.badRequest(`Already in status: ${status}`);

  const allowOverride = user.role === ROLES.SUPER_ADMIN;
  if (!allowOverride && !canTransition(from, status)) {
    throw ApiError.badRequest(
      `Invalid transition: ${from} → ${status}. Allowed: ${STATUS_TRANSITIONS[from].join(', ') || 'none'}`,
    );
  }

  complaint.status = status;
  // pre('save') hook auto-pushes history; we add note + actor manually
  complaint.history.push({ status, note, changedBy: user._id });

  if (status === COMPLAINT_STATUS.RESOLVED) complaint.resolvedAt = new Date();
  if (status === COMPLAINT_STATUS.IN_PROGRESS && !complaint.acknowledgedAt) {
    complaint.acknowledgedAt = new Date();
  }

  await complaint.save();

  audit(ACTIVITY_ACTIONS.COMPLAINT_STATUS_CHANGED, {
    actor: user,
    entityId: complaint._id,
    diff: { before: { status: from }, after: { status } },
    metadata: { note },
    req,
  });

  emit(io, SOCKET_ROOMS.user(complaint.user.toString()), SOCKET_EVENTS.COMPLAINT_STATUS_CHANGED, {
    id: complaint._id,
    trackingId: complaint.trackingId,
    from,
    to: status,
    note,
  });

  const notificationType =
    status === COMPLAINT_STATUS.RESOLVED
      ? NOTIFICATION_TYPES.COMPLAINT_RESOLVED
      : NOTIFICATION_TYPES.COMPLAINT_STATUS;
  await notifyUser({
    userId: complaint.user,
    type: notificationType,
    complaint,
    extra: { to: status, note },
    io,
  });
  broadcastDashboardUpdate(io, { reason: 'status_changed', from, to: status });

  return complaint;
};

// ---------- Assignment ----------

export const assignComplaint = async ({ id, departmentId, assignedTo, note, user, io, req }) => {
  const complaint = await Complaint.findById(id);
  if (!complaint) throw ApiError.notFound('Complaint not found');
  if (!isAdmin(user)) throw ApiError.forbidden('Only admins can assign');

  const before = { department: complaint.department, assignedTo: complaint.assignedTo };

  if (departmentId) {
    const dept = await Department.findById(departmentId);
    if (!dept) throw ApiError.notFound('Department not found');
    complaint.department = dept._id;
  }
  if (assignedTo) complaint.assignedTo = assignedTo;

  if (complaint.status === COMPLAINT_STATUS.PENDING) {
    complaint.status = COMPLAINT_STATUS.ASSIGNED;
    complaint.history.push({
      status: COMPLAINT_STATUS.ASSIGNED,
      changedBy: user._id,
      note: note ?? 'Assigned',
    });
  }

  await complaint.save();

  audit(ACTIVITY_ACTIONS.COMPLAINT_ASSIGNED, {
    actor: user,
    entityId: complaint._id,
    diff: { before, after: { department: complaint.department, assignedTo: complaint.assignedTo } },
    req,
  });

  if (complaint.department) {
    emit(io, SOCKET_ROOMS.department(complaint.department.toString()), SOCKET_EVENTS.COMPLAINT_ASSIGNED, complaint);
  }
  if (assignedTo) {
    emit(io, SOCKET_ROOMS.user(assignedTo.toString()), SOCKET_EVENTS.COMPLAINT_ASSIGNED, complaint);
    await notifyUser({
      userId: assignedTo,
      type: NOTIFICATION_TYPES.COMPLAINT_ASSIGNED,
      complaint,
      io,
    });
  }
  // Tell the citizen too
  await notifyUser({
    userId: complaint.user,
    type: NOTIFICATION_TYPES.COMPLAINT_ASSIGNED,
    complaint,
    io,
  });
  broadcastDashboardUpdate(io, { reason: 'assigned' });

  return complaint;
};

// ---------- Escalation ----------

export const escalateComplaint = async ({ id, note, toDepartment, user, io, req }) => {
  const complaint = await Complaint.findById(id);
  if (!complaint) throw ApiError.notFound('Complaint not found');
  if (!isAdmin(user)) throw ApiError.forbidden('Only admins can escalate');

  if (toDepartment) complaint.department = toDepartment;
  complaint.status = COMPLAINT_STATUS.ESCALATED;
  complaint.priority = 'high';
  complaint.history.push({ status: COMPLAINT_STATUS.ESCALATED, note, changedBy: user._id });

  await complaint.save();

  audit(ACTIVITY_ACTIONS.COMPLAINT_ESCALATED, {
    actor: user,
    entityId: complaint._id,
    metadata: { note, toDepartment },
    req,
  });

  emit(io, SOCKET_ROOMS.user(complaint.user.toString()), SOCKET_EVENTS.COMPLAINT_STATUS_CHANGED, {
    id: complaint._id,
    to: COMPLAINT_STATUS.ESCALATED,
    note,
  });

  await notifyUser({
    userId: complaint.user,
    type: NOTIFICATION_TYPES.COMPLAINT_ESCALATED,
    complaint,
    extra: { note },
    io,
  });
  broadcastAdminAlert(io, {
    severity: 'high',
    complaintId: complaint._id,
    trackingId: complaint.trackingId,
    title: complaint.title,
    reason: 'escalated',
  });
  broadcastDashboardUpdate(io, { reason: 'escalated' });

  return complaint;
};

// ---------- Timeline ----------

export const getComplaintTimeline = async (id) => {
  const complaint = await Complaint.findById(id)
    .populate('history.changedBy', 'name role')
    .select('trackingId title status history createdAt resolvedAt acknowledgedAt');
  if (!complaint) throw ApiError.notFound('Complaint not found');

  const logs = await ActivityLog.find({ 'entity.kind': 'Complaint', 'entity.id': id })
    .populate('actor', 'name role')
    .sort({ createdAt: 1 })
    .lean();

  const events = [
    { type: 'submitted', at: complaint.createdAt, label: 'Complaint submitted' },
    ...complaint.history.map((h) => ({
      type: 'status',
      at: h.changedAt,
      label: `Status changed to ${h.status.replace('_', ' ')}`,
      note: h.note,
      actor: h.changedBy,
      status: h.status,
    })),
    ...logs.map((l) => ({
      type: 'activity',
      at: l.createdAt,
      label: l.action,
      actor: l.actor,
      metadata: l.metadata,
      diff: l.diff,
    })),
  ].sort((a, b) => new Date(a.at) - new Date(b.at));

  return { complaint, events };
};

// ---------- Delete ----------

export const deleteComplaint = async ({ id, user, req }) => {
  const complaint = await Complaint.findById(id);
  if (!complaint) throw ApiError.notFound('Complaint not found');

  if (!isAdmin(user) && !isOwner(complaint, user)) {
    throw ApiError.forbidden('You cannot delete this complaint');
  }
  if (!isAdmin(user) && complaint.status !== COMPLAINT_STATUS.PENDING) {
    throw ApiError.forbidden('Complaint can only be deleted while pending');
  }

  await complaint.softDelete(user._id);

  audit(ACTIVITY_ACTIONS.COMPLAINT_DELETED, {
    actor: user,
    entityId: complaint._id,
    metadata: { trackingId: complaint.trackingId, status: complaint.status },
    req,
  });

  return { id: complaint._id, trackingId: complaint.trackingId };
};

// ---------- Aggregations (kept for dashboard) ----------

export const getDashboardStats = async () => {
  const [byStatus, byCategory, byPriority, total] = await Promise.all([
    Complaint.statsByStatus(),
    Complaint.statsByCategory(),
    Complaint.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    Complaint.countDocuments(),
  ]);
  return { total, byStatus, byCategory, byPriority };
};

export const getHeatmapPoints = async () =>
  Complaint.find({ 'location.coordinates.0': { $ne: 0 } })
    .select('location category priority status -_id')
    .lean();

export const getAnalyticsData = async (period = '30d') => {
  const days = parseInt(period) || 30;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [trends, categories] = await Promise.all([
    Complaint.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          reports: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', COMPLAINT_STATUS.RESOLVED] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  return { trends, categories };
};

export const generateReport = async (format = 'csv') => {
  const complaints = await Complaint.find()
    .populate('user', 'name email')
    .populate('department', 'name')
    .lean();

  if (format === 'json') {
    return {
      buffer: Buffer.from(JSON.stringify(complaints, null, 2)),
      mimeType: 'application/json',
      fileName: `grievance_report_${Date.now()}.json`,
    };
  }

  // Basic CSV generation
  const header = 'TrackingID,Title,Status,Priority,Category,User,Department,CreatedAt\n';
  const rows = complaints.map(c => [
    c.trackingId,
    `"${c.title.replace(/"/g, '""')}"`,
    c.status,
    c.priority,
    c.category,
    c.user?.name || 'Anonymous',
    c.department?.name || 'N/A',
    c.createdAt.toISOString()
  ].join(',')).join('\n');

  return {
    buffer: Buffer.from(header + rows),
    mimeType: 'text/csv',
    fileName: `grievance_report_${Date.now()}.csv`,
  };
};
