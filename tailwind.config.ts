import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        grei: {
          paper: "#F8F7F4",
          stone: "#E7E2D8",
          sage: "#A8B8A5",
          olive: "#6F7B6A",
          champagne: "#D8C6A5",
          ink: "#3A3A3A",
        },
      },
    },
  },
  plugins: [],
};

export default config;
