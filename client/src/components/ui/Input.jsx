import { forwardRef, useId } from 'react';

import { cn } from '../../utils/cn.js';

export const Input = forwardRef(
  (
    { label, hint, error, className, leftIcon, rightIcon, id: idProp, ...rest },
    ref,
  ) => {
    const generatedId = useId();
    const id = idProp ?? generatedId;
    const hasError = Boolean(error);

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-fg">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-fg-subtle">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={id}
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? `${id}-error` : hint ? `${id}-hint` : undefined}
            className={cn(
              'block w-full rounded-lg border bg-surface px-3 py-2.5 text-sm text-fg shadow-xs',
              'transition-colors duration-fast ease-soft',
              'placeholder:text-fg-subtle',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              hasError
                ? 'border-danger focus:border-danger focus:ring-danger/25'
                : 'border-line focus:border-brand-500 focus:ring-brand-500/25',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              className,
            )}
            {...rest}
          />
          {rightIcon && (
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-fg-subtle">
              {rightIcon}
            </span>
          )}
        </div>
        {hint && !hasError && (
          <p id={`${id}-hint`} className="mt-1 text-xs text-fg-subtle">
            {hint}
          </p>
        )}
        {hasError && (
          <p id={`${id}-error`} className="mt-1 text-xs text-danger">
            {error}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = 'Input';
