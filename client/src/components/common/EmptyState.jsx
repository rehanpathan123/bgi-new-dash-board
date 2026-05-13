import { motion } from 'framer-motion';

import { cn } from '../../utils/cn.js';

const DefaultIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

export const EmptyState = ({ icon, title = 'Nothing here yet', description, action, className }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    className={cn(
      'flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center',
      className,
    )}
  >
    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-surface-2 text-fg-muted">
      {icon ?? <DefaultIcon />}
    </div>
    <h3 className="mt-4 text-base font-semibold text-fg">{title}</h3>
    {description && <p className="mt-1.5 max-w-sm text-sm text-fg-muted">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </motion.div>
);
