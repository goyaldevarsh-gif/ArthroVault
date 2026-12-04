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
      borderRadius: { xl2: '1.125rem' },
      keyframes: {
        pop: { '0%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.03)' }, '100%': { transform: 'scale(1)' } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-5px)' }, '75%': { transform: 'translateX(5px)' } },
        rise: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } }
      },
      animation: { pop: 'pop 0.35s ease-out', shake: 'shake 0.3s ease-in-out 2', rise: 'rise 0.3s ease-out both' }
    }
  },
  plugins: []
};
