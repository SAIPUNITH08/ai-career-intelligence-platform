import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0f1115",
        panel: "#1e1e2e",
        border: "rgba(255,255,255,.08)",
        lime: { DEFAULT: "#b8ff3d", dark: "#65f06e" },
        violet: { DEFAULT: "#7c3aed", light: "#a855f7" },
        muted: "#9ca3af",
      },
      borderRadius: { xl: "14px", lg: "10px" },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
