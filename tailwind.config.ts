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
        background: "#0f1117",
        surface: "#171a23",
        "surface-hover": "#1f232f",
        border: "#262b38",
        foreground: "#e6e8ee",
        muted: "#8b93a7",
        accent: {
          DEFAULT: "#22c55e",
          hover: "#16a34a",
          muted: "#14532d",
        },
        gold: "#facc15",
        silver: "#cbd5e1",
        bronze: "#d97757",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      keyframes: {
        "slide-in": {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "slide-in": "slide-in 0.35s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
