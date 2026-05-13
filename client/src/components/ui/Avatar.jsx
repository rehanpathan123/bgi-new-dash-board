import { useState } from 'react';

import { cn } from '../../utils/cn.js';

const SIZES = {
  xs: 'h-6 w-6 text-2xs',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
};

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || '·';

export const Avatar = ({ src, name = 'User', size = 'md', className, ring }) => {
  const [errored, setErrored] = useState(false);
  const showImage = src && !errored;

  return (
    <span
      className={cn(
        'inline-flex select-none items-center justify-center overflow-hidden rounded-full bg-brand-100 font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
        ring && 'ring-2 ring-bg',
        SIZES[size],
        className,
      )}
      title={name}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          onError={() => setErrored(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        initials(name)
      )}
    </span>
  );
};

export const AvatarGroup = ({ children, max = 3 }) => {
  const arr = Array.isArray(children) ? children : [children];
  const visible = arr.slice(0, max);
  const overflow = arr.length - visible.length;
  return (
    <div className="flex -space-x-2">
      {visible}
      {overflow > 0 && (
        <Avatar name={`+${overflow}`} ring className="bg-surface-3 text-fg-muted" />
      )}
    </div>
  );
};
