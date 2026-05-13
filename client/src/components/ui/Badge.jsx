import { cn } from '../../utils/cn.js';

const VARIANTS = {
  default: 'bg-surface-2 text-fg-muted',
  brand: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/15 text-warning',
  danger: 'bg-danger/10 text-danger',
  info: 'bg-info/10 text-info',
  outline: 'border border-line text-fg-muted',
};

const SIZES = {
  sm: 'px-1.5 py-0.5 text-2xs',
  md: 'px-2 py-0.5 text-xs',
  lg: 'px-2.5 py-1 text-xs',
};

export const Badge = ({ variant = 'default', size = 'md', dot = false, className, children }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full font-medium tracking-wide',
      VARIANTS[variant],
      SIZES[size],
      className,
    )}
  >
    {dot && (
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          variant === 'success' && 'bg-success',
          variant === 'warning' && 'bg-warning',
          variant === 'danger' && 'bg-danger',
          variant === 'info' && 'bg-info',
          variant === 'brand' && 'bg-brand-500',
          variant === 'default' && 'bg-fg-subtle',
          variant === 'outline' && 'bg-fg-subtle',
        )}
      />
    )}
    {children}
  </span>
);
