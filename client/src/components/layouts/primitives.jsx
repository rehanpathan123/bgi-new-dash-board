import { cn } from '../../utils/cn.js';

/** Centered max-width wrapper. */
export const Container = ({ size = '7xl', className, children, ...rest }) => (
  <div
    className={cn(
      'mx-auto w-full px-4 sm:px-6',
      size === '4xl' && 'max-w-4xl',
      size === '5xl' && 'max-w-5xl',
      size === '6xl' && 'max-w-6xl',
      size === '7xl' && 'max-w-7xl',
      className,
    )}
    {...rest}
  >
    {children}
  </div>
);

/** Vertical-rhythm section. */
export const Section = ({ className, children, ...rest }) => (
  <section className={cn('py-8 sm:py-10', className)} {...rest}>
    {children}
  </section>
);

/** Flex column stack with consistent gap. */
export const Stack = ({ gap = 4, className, children, ...rest }) => (
  <div className={cn('flex flex-col', `gap-${gap}`, className)} {...rest}>
    {children}
  </div>
);

/** Flex row stack — for inline groups. */
export const HStack = ({ gap = 3, align = 'center', className, children, ...rest }) => (
  <div
    className={cn(
      'flex',
      align === 'center' && 'items-center',
      align === 'start' && 'items-start',
      align === 'end' && 'items-end',
      align === 'between' && 'justify-between',
      `gap-${gap}`,
      className,
    )}
    {...rest}
  >
    {children}
  </div>
);

/** Sticky page header with title + subtitle + actions slot. */
export const PageHeader = ({ title, subtitle, eyebrow, actions, className }) => (
  <div className={cn('flex flex-col gap-3 pb-6 sm:flex-row sm:items-end sm:justify-between', className)}>
    <div>
      {eyebrow && (
        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-fg-subtle">{eyebrow}</p>
      )}
      <h1 className="text-balance text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
        {title}
      </h1>
      {subtitle && <p className="mt-1 text-sm text-fg-muted">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </div>
);

/** Divider with optional centered label. */
export const Divider = ({ label, className }) => {
  if (!label) return <hr className={cn('border-line', className)} />;
  return (
    <div className={cn('relative flex items-center', className)}>
      <span className="flex-1 border-t border-line" />
      <span className="px-3 text-xs uppercase tracking-wide text-fg-subtle">{label}</span>
      <span className="flex-1 border-t border-line" />
    </div>
  );
};
