/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sky: {
          50: '#EAF6FF', 100: '#CDEBFF', 300: '#7FCBFF',
          500: '#2BA3F2', 700: '#1573C4',
        },
        ink: { 900: '#0E2A3B' },
        block: {
          food: '#FF8A5B', cafe: '#C58BFF', content: '#3FC8A0',
          stay: '#5B7BFF', move: '#9AA7B2', sleep: '#6E7CA0', free: '#C9D4DE',
        },
      },
      boxShadow: { sky: '0 8px 24px rgba(43,163,242,.15)' },
      borderRadius: { card: '16px', block: '12px' },
    },
  },
  plugins: [],
};
