import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Gogari brand palette (guidelines section 02)
        gg: {
          obsidian: "#191919", // primary text and actions
          olive: "#343A32", // editorial campaigns
          stone: "#E5DFD4", // category surfaces, selected states
          ivory: "#F7F5F0", // main background
          gold: "#B39A70", // decorative accent only, never small text
          ink: "#191919",
          muted: "#625E57",
          border: "#E3DDD2",
        },
        solamo: {
          green: "#79B900",
          darkGreen: "#5f9200",
          lightGreen: "#f2f9e6",
          ink: "#172217",
          gray: "#5b6660",
          border: "#e8ebe4",
        },
      },
      fontFamily: {
        sans: ["var(--font-albert-sans)", "sans-serif"],
        josefin: ["var(--font-josefin)", "sans-serif"],
        inter: ["Inter", "system-ui", "sans-serif"],
        serif: ["'Cormorant Garamond'", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
