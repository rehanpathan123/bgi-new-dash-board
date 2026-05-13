import { cn } from '../../utils/cn.js';

/**
 * Typography component with a constrained scale so the app feels cohesive.
 * Prefer `<Text as="h1" variant="h1">` over ad-hoc `text-3xl font-bold`.
 */
const VARIANTS = {
  display: 'text-6xl font-bold tracking-tight text-balance',
  h1: 'text-4xl font-bold tracking-tight text-balance',
  h2: 'text-2xl font-semibold tracking-tight text-balance',
  h3: 'text-xl font-semibold tracking-tight',
  h4: 'text-lg font-semibold',
  body: 'text-base text-fg',
  bodyMuted: 'text-base text-fg-muted',
  small: 'text-sm text-fg-muted',
  caption: 'text-xs uppercase tracking-wide text-fg-subtle',
  mono: 'font-mono text-sm text-fg-muted',
};

const ELEMENT = {
  display: 'h1',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  body: 'p',
  bodyMuted: 'p',
  small: 'p',
  caption: 'p',
  mono: 'code',
};

export const Text = ({ as, variant = 'body', className, children, ...rest }) => {
  const Tag = as ?? ELEMENT[variant] ?? 'p';
  return (
    <Tag className={cn(VARIANTS[variant], className)} {...rest}>
      {children}
    </Tag>
  );
};
