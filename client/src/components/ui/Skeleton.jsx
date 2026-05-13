import { cn } from '../../utils/cn.js';

/**
 * Animated skeleton placeholder. Variants:
 *   <Skeleton />                 // single line
 *   <Skeleton variant="circle" /> // avatar-style
 *   <Skeleton variant="card" />  // raised card block
 */
export const Skeleton = ({ className, variant = 'line', width, height, ...rest }) => {
  const base = 'shimmer rounded-md';
  const variants = {
    line: 'h-3 w-full',
    title: 'h-5 w-2/3',
    circle: 'rounded-full',
    card: 'h-32 w-full rounded-xl',
    button: 'h-9 w-24 rounded-md',
    avatar: 'h-10 w-10 rounded-full',
  };
  return (
    <span
      aria-hidden
      className={cn(base, variants[variant], className)}
      style={{ width, height }}
      {...rest}
    />
  );
};

export const SkeletonText = ({ lines = 3, className }) => (
  <div className={cn('space-y-2', className)}>
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton
        key={i}
        className={cn('h-3 rounded', i === lines - 1 ? 'w-3/5' : 'w-full')}
      />
    ))}
  </div>
);

export const SkeletonCard = ({ className }) => (
  <div className={cn('rounded-2xl border border-line bg-surface p-5 shadow-soft', className)}>
    <div className="flex items-center gap-3">
      <Skeleton variant="avatar" />
      <div className="flex-1 space-y-2">
        <Skeleton variant="title" />
        <Skeleton className="w-1/2" />
      </div>
    </div>
    <div className="mt-4">
      <SkeletonText lines={3} />
    </div>
  </div>
);

export const SkeletonList = ({ count = 4 }) => (
  <div className="space-y-3">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);
