/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans:    ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Instrument Serif"', 'ui-serif', 'serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Semantic tokens — values come from CSS variables in styles/index.css
        bg:        'rgb(var(--bg)         / <alpha-value>)',
        surface:   'rgb(var(--surface)    / <alpha-value>)',
        elevated:  'rgb(var(--elevated)   / <alpha-value>)',
        border:    'rgb(var(--border)     / <alpha-value>)',
        ring:      'rgb(var(--ring)       / <alpha-value>)',
        text:      'rgb(var(--text)       / <alpha-value>)',
        muted:     'rgb(var(--muted)      / <alpha-value>)',
        subtle:    'rgb(var(--subtle)     / <alpha-value>)',
        accent:    'rgb(var(--accent)     / <alpha-value>)',
        'accent-hover': 'rgb(var(--accent-hover) / <alpha-value>)',
        'accent-fg': 'rgb(var(--accent-fg) / <alpha-value>)',
        success:   'rgb(var(--success)    / <alpha-value>)',
        danger:    'rgb(var(--danger)     / <alpha-value>)',
      },
      boxShadow: {
        'soft':    '0 1px 2px 0 rgb(0 0 0 / 0.04), 0 1px 3px 0 rgb(0 0 0 / 0.06)',
        'medium':  '0 4px 12px -2px rgb(0 0 0 / 0.08), 0 2px 6px -2px rgb(0 0 0 / 0.04)',
        'large':   '0 16px 40px -8px rgb(0 0 0 / 0.12), 0 4px 12px -4px rgb(0 0 0 / 0.06)',
        'accent':  '0 8px 24px -8px rgb(var(--accent) / 0.45)',
      },
      animation: {
        'fade-up':   'fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in':   'fadeIn 0.4s ease-out both',
        'shimmer':   'shimmer 2.5s linear infinite',
        'pulse-dot': 'pulseDot 1.6s ease-in-out infinite',
      },
      keyframes: {
        fadeUp:   { '0%': { opacity: 0, transform: 'translateY(12px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        fadeIn:   { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        shimmer:  { '0%': { backgroundPosition: '200% 0' }, '100%': { backgroundPosition: '-200% 0' } },
        pulseDot: { '0%, 100%': { transform: 'scale(1)', opacity: 1 }, '50%': { transform: 'scale(1.4)', opacity: 0.6 } },
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}
