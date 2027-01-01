/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      colors: {
        brand: {
          50: '#eef2ff', 100: '#e0e7ff', 200: '#c7d2fe', 300: '#a5b4fc',
          400: '#818cf8', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca',
          800: '#3730a3', 900: '#312e81', 950: '#1e1b4b',
        },
        ink: {
          950: '#050816', 900: '#070b18', 850: '#0b1124', 800: '#0f172e',
          750: '#141d3a', 700: '#1b2547', 600: '#28335c',
        },
      },
      boxShadow: {
        soft: '0 2px 10px -2px rgba(15, 23, 42, 0.10), 0 8px 30px -12px rgba(15, 23, 42, 0.18)',
        glow: '0 0 0 1px rgba(129,140,248,0.25), 0 12px 40px -8px rgba(99,102,241,0.55)',
        'glow-cyan': '0 12px 40px -8px rgba(34,211,238,0.45)',
        card: '0 1px 2px rgba(16,24,40,0.06), 0 12px 32px -16px rgba(16,24,40,0.18)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 45%, #d946ef 100%)',
        'brand-gradient-2': 'linear-gradient(135deg, #06b6d4 0%, #6366f1 55%, #a855f7 100%)',
        'mesh-light':
          'radial-gradient(at 12% 8%, rgba(99,102,241,0.16) 0px, transparent 45%), radial-gradient(at 88% 4%, rgba(217,70,239,0.12) 0px, transparent 42%), radial-gradient(at 80% 92%, rgba(6,182,212,0.14) 0px, transparent 45%)',
        'mesh-dark':
          'radial-gradient(at 10% 0%, rgba(79,70,229,0.28) 0px, transparent 45%), radial-gradient(at 90% 8%, rgba(168,85,247,0.20) 0px, transparent 42%), radial-gradient(at 82% 96%, rgba(8,145,178,0.20) 0px, transparent 48%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        'float-slow': {
          '0%,100%': { transform: 'translate(0,0) scale(1)' },
          '50%': { transform: 'translate(24px,-22px) scale(1.08)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(99,102,241,.45)' },
          '70%': { boxShadow: '0 0 0 14px rgba(99,102,241,0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(99,102,241,0)' },
        },
        'gradient-x': {
          '0%,100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'bar-grow': { from: { transform: 'scaleY(0)' }, to: { transform: 'scaleY(1)' } },
      },
      animation: {
        'fade-up': 'fade-up .5s cubic-bezier(.22,1,.36,1) both',
        'fade-in': 'fade-in .4s ease both',
        'scale-in': 'scale-in .25s cubic-bezier(.22,1,.36,1) both',
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float-slow 16s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
        'spin-slow': 'spin-slow 14s linear infinite',
        'pulse-ring': 'pulse-ring 2s cubic-bezier(.4,0,.6,1) infinite',
        'gradient-x': 'gradient-x 8s ease infinite',
      },
    },
  },
  plugins: [],
}
