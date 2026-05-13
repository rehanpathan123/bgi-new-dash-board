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

export const COMPLAINT_CATEGORIES = [
  { value: 'roads', label: 'Roads' },
  { value: 'electricity', label: 'Electricity' },
  { value: 'water_supply', label: 'Water Supply' },
  { value: 'sanitation', label: 'Garbage / Sanitation' },
  { value: 'drainage', label: 'Drainage' },
  { value: 'street_lights', label: 'Street Lights' },
  { value: 'public_safety', label: 'Public Safety' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'transport', label: 'Transport' },
  { value: 'pollution', label: 'Pollution' },
  { value: 'other', label: 'Other' },
];

export const STATUS_COLORS = {
  pending: 'bg-amber-100 text-amber-700',
  assigned: 'bg-sky-100 text-sky-700',
  in_progress: 'bg-blue-100 text-blue-700',
  escalated: 'bg-purple-100 text-purple-700',
  resolved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700',
};

export const PRIORITY_COLORS = {
  low: 'bg-emerald-100 text-emerald-700',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-rose-100 text-rose-700',
};
