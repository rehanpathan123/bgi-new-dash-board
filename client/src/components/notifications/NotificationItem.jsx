import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

import { ROUTES } from '../../constants/routes.js';
import { cn } from '../../utils/cn.js';
import { timeAgo } from '../../utils/formatDate.js';

const ICONS = {
  'complaint:created': '📨',
  'complaint:assigned': '👤',
  'complaint:status_changed': '🔁',
  'complaint:escalated': '⚠️',
  'complaint:resolved': '✅',
  'feedback:received': '⭐',
  system: '🛎️',
};

export const NotificationItem = ({ notification, onClick, onRemove }) => {
  const complaintId = notification.relatedTo?.kind === 'Complaint' && notification.relatedTo?.ref;
  const Wrapper = complaintId ? Link : 'div';
  const wrapperProps = complaintId ? { to: ROUTES.COMPLAINT_DETAIL(complaintId) } : {};

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={cn(
        'group relative flex gap-3 border-b border-slate-100 px-3 py-2.5 last:border-b-0 transition-colors',
        notification.isRead ? 'bg-white' : 'bg-brand-50/50',
      )}
    >
      <span aria-hidden className="mt-0.5 text-lg">
        {ICONS[notification.type] ?? '🔔'}
      </span>

      <Wrapper
        {...wrapperProps}
        onClick={onClick}
        className="min-w-0 flex-1 cursor-pointer text-left"
      >
        <p
          className={cn(
            'text-sm leading-tight',
            notification.isRead ? 'text-slate-700' : 'font-semibold text-slate-900',
          )}
        >
          {notification.title}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{notification.message}</p>
        <p className="mt-1 text-[11px] text-slate-400">{timeAgo(notification.createdAt)}</p>
      </Wrapper>

      {!notification.isRead && (
        <span
          aria-hidden
          className="absolute right-3 top-3 h-2 w-2 rounded-full bg-brand-500"
        />
      )}

      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onRemove(notification._id);
          }}
          className="invisible self-start rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600 group-hover:visible"
          aria-label="Remove"
        >
          ✕
        </button>
      )}
    </motion.li>
  );
};
