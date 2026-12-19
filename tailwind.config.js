/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Gujarati', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#050914',
          900: '#0A1124',
          800: '#111B36',
          700: '#1A284D',
        },
      },
    },
  },
  plugins: [],
};
