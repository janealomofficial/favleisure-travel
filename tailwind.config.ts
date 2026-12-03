import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B1F2A",
        fjord: "#14506B",
        lagoon: "#3FA7A3",
        mist: "#F4F7F8",
        paper: "#FFFFFF",
        slate: "#5B6B75",
        line: "#DDE5E9",
        sun: "#F4B860",
      },
      fontFamily: {
        display: ['"Switzer"', "var(--font-inter)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        float: "0 24px 48px -16px rgba(11,31,42,0.35)",
      },
      maxWidth: {
        page: "1240px",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
} satisfies Config;
