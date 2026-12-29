/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#14243A',
        primary: '#2563EB',
        'primary-light': '#EFF6FF',
        white: '#FFFFFF',
        background: '#F8FAFC',
        text: '#172033',
        'text-muted': '#64748B',
        success: '#16A34A',
        error: '#DC2626',
        border: '#E2E8F0',
        warning: '#D97706',
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
