import { cn } from '../../utils/cn.js';

const SIZES = { xs: 'h-3 w-3 border-2', sm: 'h-4 w-4 border-2', md: 'h-5 w-5 border-2', lg: 'h-7 w-7 border-[3px]' };

export const Spinner = ({ size = 'md', className }) => (
  <span
    role="status"
    aria-label="Loading"
    className={cn(
      'inline-block animate-spin rounded-full border-current/25 border-t-current',
      SIZES[size],
      className,
    )}
  />
);
