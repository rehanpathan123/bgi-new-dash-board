import { Toaster as HotToaster, toast as hotToast } from 'react-hot-toast';

import { useTheme } from '../../hooks/useTheme.js';

/** Branded Toaster — mount once at the app root in place of react-hot-toast's default. */
export const Toaster = () => {
  const { resolved } = useTheme();
  const isDark = resolved === 'dark';

  return (
    <HotToaster
      position="top-right"
      gutter={10}
      toastOptions={{
        duration: 3500,
        style: {
          background: isDark ? 'rgb(16 19 26)' : 'rgb(255 255 255)',
          color: isDark ? 'rgb(234 237 243)' : 'rgb(17 24 39)',
          border: `1px solid ${isDark ? 'rgb(38 44 56)' : 'rgb(226 229 234)'}`,
          borderRadius: '12px',
          padding: '12px 14px',
          fontSize: '14px',
          boxShadow: isDark
            ? '0 4px 12px rgb(0 0 0 / 0.35), 0 24px 60px -12px rgb(0 0 0 / 0.5)'
            : '0 4px 12px rgb(15 23 42 / 0.06), 0 24px 60px -12px rgb(15 23 42 / 0.15)',
        },
        success: { iconTheme: { primary: 'rgb(16 185 129)', secondary: 'white' } },
        error: { iconTheme: { primary: 'rgb(239 68 68)', secondary: 'white' } },
      }}
    />
  );
};

/** Convenience helpers — same API as react-hot-toast, with `loading` returning the id. */
export const toast = {
  success: (msg, opts) => hotToast.success(msg, opts),
  error: (msg, opts) => hotToast.error(msg, opts),
  info: (msg, opts) => hotToast(msg, opts),
  loading: (msg, opts) => hotToast.loading(msg, opts),
  dismiss: (id) => hotToast.dismiss(id),
  promise: hotToast.promise,
};
