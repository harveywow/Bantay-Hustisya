/** @type {import('tailwindcss').Config} */
// The colours come from carbon-copy forms: blue ink, a pink copy for the
// citizen, a yellow copy for the official, and a red rubber stamp.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#1b2a7a', dark: '#141c4a', soft: '#56608f', line: '#c5cbe6', wash: '#eef0fa' },
        pink: { DEFAULT: '#f8c9d1', light: '#fdecef' },
        yellow: { DEFAULT: '#ffe07a', light: '#fff6d6' },
        stamp: { DEFAULT: '#c2132f', dark: '#9c0d24' },
        done: '#1c7340',
        chart: { received: '#2b45c4', resolved: '#d6336c' }
      },
      fontFamily: {
        sans: ['"Archivo Variable"', 'Arial', 'sans-serif'],
        typed: ['"Courier Prime"', '"Courier New"', 'monospace']
      }
    }
  },
  plugins: []
};
