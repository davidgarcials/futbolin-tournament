/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "dark-bg": "#0a0e1a",
        "dark-card": "#1a1f35",
        "dark-border": "#2a3150",
        "accent-gold": "#ffd700",
        "accent-blue": "#00bfff",
        "accent-purple": "#9333ea",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      animation: {
        glow: "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        glow: {
          from: { boxShadow: "0 0 5px #00bfff, 0 0 10px #00bfff" },
          to: {
            boxShadow: "0 0 10px #00bfff, 0 0 20px #00bfff, 0 0 30px #9333ea",
          },
        },
      },
    },
  },
  plugins: [],
};
