/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        telegram: {
          blue: '#2AABEE',
          dark: '#217DBB',
          light: '#E7F3FF',
        },
      },
    },
  },
  plugins: [],
};
