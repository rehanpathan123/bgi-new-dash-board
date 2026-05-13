import { motion } from 'framer-motion';

import { cn } from '../../utils/cn.js';

export const Switch = ({ checked, onChange, disabled, label, id, className }) => (
  <label className={cn('inline-flex cursor-pointer items-center gap-3', disabled && 'cursor-not-allowed opacity-60', className)} htmlFor={id}>
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={cn(
        'relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors duration-fast ease-soft',
        'focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        checked ? 'bg-brand-600 dark:bg-brand-500' : 'bg-surface-3',
      )}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 700, damping: 30 }}
        className={cn(
          'inline-block h-5 w-5 rounded-full bg-white shadow-sm',
          checked ? 'ml-4' : 'ml-0.5',
        )}
      />
    </button>
    {label && <span className="text-sm text-fg">{label}</span>}
  </label>
);
