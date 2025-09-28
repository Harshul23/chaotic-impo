/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          'primary': '#6366F1',
          'secondary': '#EC4899',
          'background': '#1F2937',
          'surface': '#374151',
          'text-primary': '#F9FAFB',
          'text-secondary': '#D1D5DB',
        },
        fontFamily: {
          sans: ['"Poppins"', 'sans-serif'],
        },
      },
    },
    plugins: [],
  }