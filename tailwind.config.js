/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#0B3D4A', 2: '#102A43' },
        teal: { DEFAULT: '#14B8A6', light: '#E6F7F5', dark: '#0F8F82' },
        bg: '#F4F6F8',
        ink: { DEFAULT: '#172B3A', muted: '#64748B' },
        warn: '#E5A34C',
        danger: '#D9534F',
        success: '#218C74'
      },
      fontFamily: { sans: ['Inter Variable', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'] },
      boxShadow: { card: '0 1px 2px rgba(16,42,67,0.06), 0 2px 8px rgba(16,42,67,0.05)' },
      borderRadius: { xl2: '1.125rem' }
    }
  },
  plugins: []
};
