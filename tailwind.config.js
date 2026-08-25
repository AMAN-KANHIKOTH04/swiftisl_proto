/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0c',
        surface: '#121216',
        primary: '#ff6b00',
        secondary: '#ffb800',
        text: '#f8f9fa',
        muted: '#8e929a',
      },
      backgroundImage: {
        'carbon-fiber': 'repeating-linear-gradient(45deg, #121216 25%, transparent 25%, transparent 75%, #121216 75%, #121216), repeating-linear-gradient(45deg, #121216 25%, #0a0a0c 25%, #0a0a0c 75%, #121216 75%, #121216)',
      }
    },
  },
  plugins: [],
}
