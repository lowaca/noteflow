/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          light: '#fafaf9',
          dark: '#1a1a1a',
        },
        surface: {
          light: '#ffffff',
          dark: '#262626',
        },
        text: {
          light: '#1f1f1f',
          dark: '#f5f5f5',
        },
        muted: {
          light: '#6b7280',
          dark: '#9ca3af',
        },
        border: {
          light: '#e5e7eb',
          dark: '#3f3f46',
        },
        brand: {
          50: '#fef3ec',
          100: '#fde2cf',
          200: '#fbc09c',
          300: '#f99d6a',
          400: '#f77a3d',
          500: '#e85d20',
          600: '#c44a14',
          700: '#9a3a10',
          800: '#6f2a0c',
          900: '#451a07',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 2px 8px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.06)',
        card: '0 1px 3px rgba(0, 0, 0, 0.05), 0 4px 12px rgba(0, 0, 0, 0.04)',
        elevated: '0 4px 16px rgba(0, 0, 0, 0.08), 0 8px 32px rgba(0, 0, 0, 0.06)',
      },
      borderRadius: {
        xl: '14px',
        '2xl': '20px',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out',
        'slide-up': 'slide-up 200ms ease-out',
        'slide-in-right': 'slide-in-right 240ms ease-out',
      },
    },
  },
  plugins: [],
};
