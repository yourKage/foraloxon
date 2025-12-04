/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",          // normal
    "./src/components/**/*.{js,jsx,ts,tsx}", // extra safety
    "./src/**/*.jsx",                      // extra safety #2
  ],
  theme: {
    extend: {
      fontFamily: {
        cormorant: ['"Cormorant Garamond"', "serif"],
      },
    },
  },
  plugins: [],
};