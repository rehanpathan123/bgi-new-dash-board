import { forwardRef } from 'react';

import { cn } from '../../utils/cn.js';

export const Card = forwardRef(
  ({ as: Tag = 'div', className, children, hoverable, interactive, ...rest }, ref) => (
    <Tag
      ref={ref}
      className={cn(
        'rounded-2xl border border-line bg-surface shadow-soft',
        hoverable && 'transition-shadow duration-med ease-soft hover:shadow-lifted',
        interactive && 'transition-all duration-med ease-soft hover:-translate-y-0.5 hover:shadow-lifted',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  ),
);
Card.displayName = 'Card';

export const CardHeader = ({ className, children, ...rest }) => (
  <div className={cn('flex items-start justify-between gap-4 border-b border-line p-5', className)} {...rest}>
    {children}
  </div>
);

export const CardBody = ({ className, children, ...rest }) => (
  <div className={cn('p-5', className)} {...rest}>
    {children}
  </div>
);

export const CardFooter = ({ className, children, ...rest }) => (
  <div className={cn('flex items-center justify-end gap-2 border-t border-line p-4', className)} {...rest}>
    {children}
  </div>
);

export const CardTitle = ({ className, children, ...rest }) => (
  <h3 className={cn('text-base font-semibold text-fg', className)} {...rest}>
    {children}
  </h3>
);

export const CardDescription = ({ className, children, ...rest }) => (
  <p className={cn('mt-1 text-sm text-fg-muted', className)} {...rest}>
    {children}
  </p>
);
