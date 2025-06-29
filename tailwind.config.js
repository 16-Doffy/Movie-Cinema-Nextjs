/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './app/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#e6007a', // Màu chủ đạo
        background: '#18181b',
        foreground: '#f4f4f5',
        destructive: '#dc2626',
        'pink-500': '#ec4899',
        'cyan-400': '#22d3ee',
        'yellow-400': '#facc15',
      },
    },
  },
  plugins: [],
}; 