/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#070810',
          900: '#0b0e1a',
          800: '#10131f',
          700: '#171b2c',
        },
        accent: {
          blue: '#2563eb',
          cyan: '#22d3ee',
          violet: '#8b5cf6',
          purple: '#a855f7',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      backgroundImage: {
        'grid-pattern':
          'linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.06) 1px, transparent 1px)',
        'dot-pattern': 'radial-gradient(rgba(148,163,184,0.18) 1px, transparent 1px)',
        'glow-radial':
          'radial-gradient(circle at center, rgba(59,130,246,0.25), transparent 70%)',
      },
      backgroundSize: {
        grid: '40px 40px',
        dot: '22px 22px',
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(59,130,246,0.45)',
        'glow-violet': '0 0 40px -10px rgba(139,92,246,0.45)',
        'glow-cyan': '0 0 40px -10px rgba(34,211,238,0.45)',
      },
      animation: {
        'spin-slow': 'spin 14s linear infinite',
        float: 'float 6s ease-in-out infinite',
        blink: 'blink 1s step-end infinite',
        marquee: 'marquee 24s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}

