import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{html,js,svelte,ts}",
    "./src/routes/**/*.{svelte,ts,js}",
    "./src/lib/**/*.{svelte,ts,js}",
  ],
  theme: {
    extend: {
      colors: {
        saffron: {
          DEFAULT: "#FF9933",
          50: "#FFF8F6",
          100: "#FFE8D6",
          200: "#FFCC99",
          300: "#FFB366",
          400: "#FF9933",
          500: "#FF8000",
          600: "#CC6600",
          700: "#994D00",
          800: "#663300",
          900: "#331A00",
        },
        dharma: "#138808",
        sacred: "#000080",
        gold: "#FFD700",
        lotus: "#FFC0CB",
        "sacred-gold": "#DAA520",
        foreground: "#000000",
        muted: "#6B7280",
        orange: {
          DEFAULT: "#ff8c42",
          50: "#FFF8F5",
          100: "#FFEBDB",
          200: "#FFD2B3",
          300: "#FFB885",
          400: "#FF9E57",
          500: "#ff8c42",
          600: "#E6732B",
          700: "#B8581F",
          800: "#8A4217",
          900: "#5C2C0F",
        },
        yellow: "#ffd23f",
      },
      fontFamily: {
        sanskrit: ["Noto Sans Devanagari", "serif"],
        body: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
