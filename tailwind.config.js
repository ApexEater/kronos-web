/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        kronos: {
          50: '#f0f7ff',
          100: '#e0efff',
          200: '#b9dfff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e3a5f',
          900: '#0f172a',
          950: '#080d19',
        },
      },
    },
  },
  plugins: [],
}
