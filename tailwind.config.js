/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Plus Jakarta Sans", "sans-serif"],
        sans: ["Poppins", "sans-serif"],
      },
      backdropBlur: {
        sm: "4px",
      },
      colors: {
        "lumen-dark": "#242423",
        "lumen-snow": "#F4F7F9",
        "lumen-lime": "#AFFF00",
        "lumen-ice": "#C9DAEA",
      },
    },
  },
  plugins: [],
};
