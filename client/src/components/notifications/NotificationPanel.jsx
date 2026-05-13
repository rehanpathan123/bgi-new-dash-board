import { AnimatePresence, motion } from 'framer-motion';

import { useNotificationStore } from '../../store/notificationStore.js';

import { NotificationItem } from './NotificationItem.jsx';

export const NotificationPanel = ({ onClose }) => {
  const items = useNotificationStore((s) => s.items);
  const isLoading = useNotificationStore((s) => s.isLoading);
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const remove = useNotificationStore((s) => s.remove);

  return (
    <motion.div
      initial={{ opacity: 0, y: -6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.97 }}
      transition={{ duration: 0.15 }}
      className="absolute right-0 top-full z-50 mt-2 w-[22rem] origin-top-right overflow-hidden rounded-xl border border-slate-200 bg-white shadow-soft"
      role="dialog"
      aria-label="Notifications"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
        <h3 className="text-sm font-semibold text-slate-800">Notifications</h3>
        <button
          type="button"
          onClick={markAllRead}
          className="text-xs font-medium text-brand-600 hover:underline"
        >
          Mark all read
        </button>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {isLoading ? (
          <div className="px-3 py-8 text-center text-sm text-slate-500">Loading…</div>
        ) : items.length === 0 ? (
          <div className="px-3 py-10 text-center text-sm text-slate-500">
            You&apos;re all caught up.
          </div>
        ) : (
          <ul>
            <AnimatePresence initial={false}>
              {items.map((n) => (
                <NotificationItem
                  key={n._id}
                  notification={n}
                  onClick={() => {
                    if (!n.isRead) markRead(n._id);
                    onClose?.();
                  }}
                  onRemove={remove}
                />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </motion.div>
  );
};
