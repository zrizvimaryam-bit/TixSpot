/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          elevated: 'rgb(var(--ink-elevated) / <alpha-value>)',
          card: 'rgb(var(--ink-card) / <alpha-value>)',
          line: 'rgb(var(--ink-line) / 0.08)',
        },
        marquee: {
          gold: 'rgb(var(--marquee-gold) / <alpha-value>)',
          goldDim: 'rgb(var(--marquee-gold-dim) / <alpha-value>)',
        },
        neon: {
          crimson: 'rgb(var(--neon-crimson) / <alpha-value>)',
          crimsonDim: 'rgb(var(--neon-crimson-dim) / <alpha-value>)',
        },
        stub: {
          teal: 'rgb(var(--stub-teal) / <alpha-value>)',
        },
        paper: {
          DEFAULT: 'rgb(var(--paper) / <alpha-value>)',
          muted: 'rgb(var(--paper-muted) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        body: ['"Manrope"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        widest2: '0.25em',
      },
      boxShadow: {
        glow: '0 0 40px rgba(255, 200, 87, 0.15)',
        glowCrimson: '0 0 40px rgba(255, 59, 92, 0.2)',
      },
      backgroundImage: {
        'grain': "radial-gradient(rgba(255,255,255,0.035) 1px, transparent 1px)",
      },
      backgroundSize: {
        'grain-size': '3px 3px',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        flicker: {
          '0%, 100%': { opacity: 1 },
          '92%': { opacity: 1 },
          '93%': { opacity: 0.4 },
          '94%': { opacity: 1 },
        },
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
        flicker: 'flicker 5s infinite',
      },
    },
  },
  plugins: [],
}
