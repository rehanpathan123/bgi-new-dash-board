import { motion } from 'framer-motion';
import { forwardRef } from 'react';

import { cn } from '../../utils/cn.js';

const VARIANTS = {
  primary:
    'bg-brand-600 text-white shadow-sm hover:bg-brand-700 active:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 dark:text-fg-inverse',
  secondary: 'bg-surface-2 text-fg hover:bg-surface-3',
  outline: 'border border-line bg-transparent text-fg hover:bg-surface-2',
  ghost: 'bg-transparent text-fg-muted hover:bg-surface-2 hover:text-fg',
  danger: 'bg-danger text-white hover:opacity-90',
  success: 'bg-success text-white hover:opacity-90',
};

const SIZES = {
  xs: 'h-7 px-2.5 text-xs rounded-md gap-1',
  sm: 'h-8 px-3 text-sm rounded-md gap-1.5',
  md: 'h-10 px-4 text-sm rounded-lg gap-2',
  lg: 'h-11 px-5 text-base rounded-lg gap-2',
  xl: 'h-12 px-6 text-base rounded-xl gap-2',
  icon: 'h-9 w-9 rounded-md',
};

export const Button = forwardRef(
  (
    {
      variant = 'primary',
      size = 'md',
      type = 'button',
      className,
      children,
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      fullWidth = false,
      ...rest
    },
    ref,
  ) => (
    <motion.button
      ref={ref}
      type={type}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.12, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'inline-flex select-none items-center justify-center font-medium transition-colors duration-fast ease-soft',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current" />
      ) : (
        leftIcon
      )}
      {children}
      {!loading && rightIcon}
    </motion.button>
  ),
);
Button.displayName = 'Button';
