/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#f3eee6',
          card: '#fffdf9',
          deep: '#e6dfd3',
        },
        ink: {
          DEFAULT: '#1c1915',
          soft: '#4a453e',
        },
        teal: {
          DEFAULT: '#0e6e68',
          deep: '#0a524e',
          soft: '#e5f4f1',
        },
        coral: '#c65b42',
        good: '#146c43',
        studio: {
          DEFAULT: '#101614',
          card: '#17211e',
          line: '#2c3c37',
          text: '#f4f1ea',
          muted: '#c5d4ce',
        },
      },
      fontFamily: {
        sans: ['Avenir Next', 'Segoe UI', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Iowan Old Style', 'Palatino Linotype', 'Palatino', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 24px 50px -32px rgba(48, 36, 16, 0.45)',
      },
    },
  },
  plugins: [],
}
