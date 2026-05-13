import { COMPLAINT_STATUS } from './complaint.js';

/**
 * Allowed status transitions. Source → array of valid target statuses.
 * Terminal states (resolved, rejected) cannot transition further from a normal flow,
 * but super_admin can override via service flag.
 */
export const STATUS_TRANSITIONS = Object.freeze({
  [COMPLAINT_STATUS.PENDING]: [
    COMPLAINT_STATUS.ASSIGNED,
    COMPLAINT_STATUS.IN_PROGRESS,
    COMPLAINT_STATUS.REJECTED,
  ],
  [COMPLAINT_STATUS.ASSIGNED]: [
    COMPLAINT_STATUS.IN_PROGRESS,
    COMPLAINT_STATUS.ESCALATED,
    COMPLAINT_STATUS.REJECTED,
  ],
  [COMPLAINT_STATUS.IN_PROGRESS]: [
    COMPLAINT_STATUS.RESOLVED,
    COMPLAINT_STATUS.ESCALATED,
    COMPLAINT_STATUS.REJECTED,
  ],
  [COMPLAINT_STATUS.ESCALATED]: [
    COMPLAINT_STATUS.IN_PROGRESS,
    COMPLAINT_STATUS.RESOLVED,
    COMPLAINT_STATUS.REJECTED,
  ],
  [COMPLAINT_STATUS.RESOLVED]: [],
  [COMPLAINT_STATUS.REJECTED]: [],
});

export const canTransition = (from, to) => STATUS_TRANSITIONS[from]?.includes(to) ?? false;
