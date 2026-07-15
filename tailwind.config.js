/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: {
          DEFAULT: '#05080D',
          soft: '#0A0F18',
        },
        panel: {
          DEFAULT: '#0B1220',
          light: '#111A2C',
        },
        signal: {
          blue: '#4C8DFF',
          blueDim: '#2E5CB8',
        },
        pulse: {
          cyan: '#22F0D8',
          cyanDim: '#12857A',
        },
        alert: {
          amber: '#FFB454',
          red: '#FF5470',
          green: '#3EE083',
        },
        ink: {
          primary: '#E8F0FF',
          muted: '#7C8AA5',
          faint: '#4A5670',
        },
        glass: 'rgba(148,196,255,0.12)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backdropBlur: {
        xs: '2px',
        glass: '20px',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.04)',
        glow: '0 0 24px rgba(76,141,255,0.35)',
        glowCyan: '0 0 24px rgba(34,240,216,0.35)',
      },
      animation: {
        'pulse-ring': 'pulse-ring 3s cubic-bezier(0.4,0,0.6,1) infinite',
        scanline: 'scanline 4s linear infinite',
        'fade-up': 'fade-up 0.5s ease-out both',
        shimmer: 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(0.6)', opacity: '0.8' },
          '80%': { transform: 'scale(2.2)', opacity: '0' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
