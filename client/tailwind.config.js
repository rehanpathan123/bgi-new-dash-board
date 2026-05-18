/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Semantic tokens — driven by CSS variables in styles/index.css.
        // Use these in new code instead of raw slate-*/zinc-* so dark mode "just works".
        bg: 'rgb(var(--color-bg) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        'surface-2': 'rgb(var(--color-surface-2) / <alpha-value>)',
        'surface-3': 'rgb(var(--color-surface-3) / <alpha-value>)',
        line: 'rgb(var(--color-line) / <alpha-value>)',
        'line-strong': 'rgb(var(--color-line-strong) / <alpha-value>)',
        fg: 'rgb(var(--color-fg) / <alpha-value>)',
        'fg-muted': 'rgb(var(--color-fg-muted) / <alpha-value>)',
        'fg-subtle': 'rgb(var(--color-fg-subtle) / <alpha-value>)',
        'fg-inverse': 'rgb(var(--color-fg-inverse) / <alpha-value>)',

        brand: {
          50: 'rgb(var(--color-brand-50) / <alpha-value>)',
          100: 'rgb(var(--color-brand-100) / <alpha-value>)',
          200: 'rgb(var(--color-brand-200) / <alpha-value>)',
          300: 'rgb(var(--color-brand-300) / <alpha-value>)',
          400: 'rgb(var(--color-brand-400) / <alpha-value>)',
          500: 'rgb(var(--color-brand-500) / <alpha-value>)',
          600: 'rgb(var(--color-brand-600) / <alpha-value>)',
          700: 'rgb(var(--color-brand-700) / <alpha-value>)',
          800: 'rgb(var(--color-brand-800) / <alpha-value>)',
          900: 'rgb(var(--color-brand-900) / <alpha-value>)',
        },

        success: 'rgb(var(--color-success) / <alpha-value>)',
        warning: 'rgb(var(--color-warning) / <alpha-value>)',
        danger: 'rgb(var(--color-danger) / <alpha-value>)',
        info: 'rgb(var(--color-info) / <alpha-value>)',

        priority: {
          low: 'rgb(var(--color-success) / <alpha-value>)',
          medium: 'rgb(var(--color-warning) / <alpha-value>)',
          high: 'rgb(var(--color-danger) / <alpha-value>)',
        },
      },

      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },

      fontSize: {
        // Apple-ish display scale with tight tracking on large sizes
        '2xs': ['11px', { lineHeight: '14px', letterSpacing: '0.02em' }],
        xs: ['12px', { lineHeight: '16px' }],
        sm: ['13px', { lineHeight: '20px' }],
        base: ['15px', { lineHeight: '22px' }],
        md: ['16px', { lineHeight: '24px' }],
        lg: ['18px', { lineHeight: '26px' }],
        xl: ['20px', { lineHeight: '28px', letterSpacing: '-0.005em' }],
        '2xl': ['24px', { lineHeight: '32px', letterSpacing: '-0.01em' }],
        '3xl': ['30px', { lineHeight: '38px', letterSpacing: '-0.015em' }],
        '4xl': ['36px', { lineHeight: '44px', letterSpacing: '-0.02em' }],
        '5xl': ['48px', { lineHeight: '56px', letterSpacing: '-0.025em' }],
        '6xl': ['60px', { lineHeight: '68px', letterSpacing: '-0.03em' }],
        '7xl': ['72px', { lineHeight: '80px', letterSpacing: '-0.035em' }],
      },

      borderRadius: {
        xs: '4px',
        sm: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
        '3xl': '28px',
      },

      boxShadow: {
        // Multi-layer shadows like macOS / Airbnb
        xs: '0 1px 2px rgb(var(--color-shadow) / 0.04)',
        sm: '0 1px 2px rgb(var(--color-shadow) / 0.06), 0 1px 3px rgb(var(--color-shadow) / 0.04)',
        soft:
          '0 1px 2px rgb(var(--color-shadow) / 0.04), 0 4px 14px -2px rgb(var(--color-shadow) / 0.08)',
        lifted:
          '0 2px 4px rgb(var(--color-shadow) / 0.06), 0 12px 28px -6px rgb(var(--color-shadow) / 0.12)',
        overlay:
          '0 4px 12px rgb(var(--color-shadow) / 0.10), 0 24px 60px -12px rgb(var(--color-shadow) / 0.25)',
        glow: '0 0 0 4px rgb(var(--color-brand-500) / 0.18)',
        inner: 'inset 0 1px 0 0 rgb(255 255 255 / 0.06)',
      },

      transitionTimingFunction: {
        soft: 'cubic-bezier(0.22, 1, 0.36, 1)',
        pop: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        emphasized: 'cubic-bezier(0.2, 0, 0, 1)',
      },

      transitionDuration: {
        DEFAULT: '180ms',
        fast: '120ms',
        med: '240ms',
        slow: '360ms',
      },

      keyframes: {
        'fade-in': { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: 0, transform: 'scale(0.96)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },

      animation: {
        'fade-in': 'fade-in 240ms cubic-bezier(0.22,1,0.36,1)',
        'fade-up': 'fade-up 280ms cubic-bezier(0.22,1,0.36,1)',
        'scale-in': 'scale-in 200ms cubic-bezier(0.22,1,0.36,1)',
        shimmer: 'shimmer 1.6s linear infinite',
        'spin-slow': 'spin-slow 1.2s linear infinite',
      },

      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
