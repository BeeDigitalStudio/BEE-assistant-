/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bee: {
          bg: '#101713',
          surface: '#19251E',
          surfaceLight: '#213127',
          gold: '#D6B66E',
          goldHover: '#E2C684',
          goldDim: 'rgba(214, 182, 110, 0.16)',
          green: '#426B50',
          greenLight: '#528262',
          text: '#F5F2E9',
          muted: '#A6AEA5',
          border: 'rgba(214, 182, 110, 0.18)',
          borderSubtle: 'rgba(245, 242, 233, 0.08)',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 24px 64px -16px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(214, 182, 110, 0.16)',
        goldGlow: '0 8px 30px -6px rgba(214, 182, 110, 0.35)',
        soft: '0 10px 30px -12px rgba(0, 0, 0, 0.45)',
      },
      keyframes: {
        'widget-in': {
          '0%': { opacity: '0', transform: 'translateY(16px) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'dot-pulse': {
          '0%, 80%, 100%': { opacity: '0.3', transform: 'scale(0.85)' },
          '40%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'widget-in': 'widget-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'fade-up': 'fade-up 0.24s ease-out forwards',
        'dot-pulse': 'dot-pulse 1.3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
