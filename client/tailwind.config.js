/** Colour tokens resolve to CSS variables (see src/styles/theme.css) so every
 *  utility class re-skins with [data-theme] and still supports /alpha modifiers. */
const token = (name) => `rgb(var(${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        base: token('--c-base'),
        card: token('--c-surface'),
        surface: token('--c-surface'),
        'surface-2': token('--c-surface-2'),
        edge: token('--c-edge'),
        primary: token('--c-text'),
        secondary: token('--c-text-muted'),
        accent: token('--c-accent'),
        'accent-glow': token('--c-accent-glow'),
        'accent-contrast': token('--c-accent-contrast'),
        'accent-hover': token('--c-accent-glow'),
        cyber: {
          blue: token('--c-accent'),
          darkblue: token('--c-surface'),
          purple: token('--c-accent-2'),
          red: token('--c-danger'),
          green: token('--c-success'),
        },
        'sev-critical': '#ff4757',
        'sev-high': '#ff6b6b',
        'sev-medium': '#feca57',
        'sev-low': '#54a0ff',
      },
      fontFamily: {
        display: ['"42dot Sans"', 'sans-serif'],
        brand: ['"42dot Sans"', 'sans-serif'],
        mono: ['"Geist Mono"', '"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 14px rgb(var(--c-accent-glow) / 0.35)',
        'glow-purple': '0 0 14px rgb(var(--c-accent-2) / 0.35)',
        panel: 'var(--glass-shadow)',
        lift: 'var(--glass-shadow-hover)',
      },
      keyframes: {
        'pulse-dot': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
        'slide-in': {
          from: { transform: 'translateX(-8px)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        'pop-in': {
          from: { transform: 'scale(0.92) translateY(6px)', opacity: '0' },
          to: { transform: 'scale(1) translateY(0)', opacity: '1' },
        },
        holo: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        'pulse-dot': 'pulse-dot 2s ease-in-out infinite',
        'slide-in': 'slide-in 240ms ease-out both',
        shimmer: 'shimmer 1.4s linear infinite',
        'pop-in': 'pop-in 300ms cubic-bezier(0.34, 1.56, 0.64, 1) both',
        holo: 'holo 1.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
