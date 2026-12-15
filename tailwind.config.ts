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
        // Gogari brand palette (Gogari_Branding.png, Dec 2026)
        gg: {
          obsidian: "#111111", // primary text, Add to cart, dark header
          olive: "#2A2A2A", // hover on black buttons, dark promo panels
          stone: "#F5F5F5", // selected states, soft surfaces
          ivory: "#FFFFFF", // main background
          gold: "#D4F542", // lime accent: Buy now, Shop now, badges, deals. Never as text on white
          lime: "#D4F542",
          ink: "#111111",
          muted: "#5F5F5F",
          border: "#E5E5E5",
          surface: "#F5F5F5", // panels and photo backgrounds
          green: "#1B7A3D", // ratings, discounts, free delivery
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
