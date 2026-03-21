/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          light: '#FFF5F5',
          DEFAULT: '#DC2626', // Senin istediğin kurumsal kırmızı
          dark: '#991B1B',
        },
      },
    },
  },
  plugins: [],
}