export const COMPLAINT_STATUS = Object.freeze({
  PENDING: 'pending',
  ASSIGNED: 'assigned',
  IN_PROGRESS: 'in_progress',
  ESCALATED: 'escalated',
  RESOLVED: 'resolved',
  REJECTED: 'rejected',
});

export const COMPLAINT_PRIORITY = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
});

export const COMPLAINT_CATEGORIES = Object.freeze([
  'roads',
  'electricity',
  'water_supply',
  'sanitation',
  'drainage',
  'street_lights',
  'public_safety',
  'healthcare',
  'transport',
  'pollution',
  'other',
]);

export const STATUS_VALUES = Object.values(COMPLAINT_STATUS);
export const PRIORITY_VALUES = Object.values(COMPLAINT_PRIORITY);
