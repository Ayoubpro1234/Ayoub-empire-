
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Tajawal', 'sans-serif'],
        english: ['Montserrat', 'sans-serif'],
        royal: ['Tajawal', 'serif'], // Fallback for Royal fonts
      },
      animation: {
        'sword': 'sword-slash 0.5s ease-out forwards',
      },
      keyframes: {
        'sword-slash': {
          '0%': { width: '0%', opacity: '0', transform: 'rotate(-45deg) translateX(-50%)' },
          '50%': { opacity: '1' },
          '100%': { width: '150%', opacity: '0', transform: 'rotate(-45deg) translateX(50%)' },
        }
      }
    },
  },
  plugins: [],
}
