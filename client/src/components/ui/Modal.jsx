import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';

import { fade, scaleIn } from '../../lib/motion.js';
import { cn } from '../../utils/cn.js';

const SIZES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
  '2xl': 'max-w-3xl',
};

export const Modal = ({ open, onClose, title, description, size = 'md', children, footer }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          {...fade}
          className="fixed inset-0 z-50 grid place-items-center bg-fg/30 p-4 backdrop-blur-sm"
          onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
        >
          <motion.div
            {...scaleIn}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? 'modal-title' : undefined}
            className={cn(
              'w-full overflow-hidden rounded-2xl border border-line bg-surface text-fg shadow-overlay',
              SIZES[size],
            )}
          >
            {title && (
              <header className="border-b border-line px-5 py-4">
                <h2 id="modal-title" className="text-base font-semibold tracking-tight">
                  {title}
                </h2>
                {description && <p className="mt-1 text-sm text-fg-muted">{description}</p>}
              </header>
            )}
            <div className="px-5 py-4">{children}</div>
            {footer && (
              <footer className="flex justify-end gap-2 border-t border-line bg-surface-2/50 px-5 py-3">
                {footer}
              </footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
