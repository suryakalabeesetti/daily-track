import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        pastel: {
          blue: "#CFE8FF",
          pink: "#FFD6E8",
          teal: "#BFF2E6",
          yellow: "#FFF0A8",
          peach: "#FFE8D6",
          mint: "#BFF2E6",
          sky: "#CFE8FF",
          lavender: "#E8E1FF",
          lilac: "#F0E4FF",
          rose: "#FFD6E8",
        },
        brand: {
          50: "#f5f6ff",
          100: "#ebedff",
          200: "#d7dbff",
          300: "#b6bdff",
          400: "#8f93ff",
          500: "#6f6bfb",
          600: "#5a4de8",
          700: "#4a3ec4",
          800: "#3d349e",
          900: "#352f7d",
        },
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        soft: "0 2px 10px rgba(99, 102, 241, 0.06), 0 1px 3px rgba(0,0,0,0.04)",
        card: "0 4px 20px rgba(99, 102, 241, 0.08)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
