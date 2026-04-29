import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { neon: { cyan: "#22d3ee", pink: "#f472b6", violet: "#8b5cf6" } },
      boxShadow: { glow: "0 0 80px rgba(34,211,238,.16)" }
    }
  },
  plugins: []
};
export default config;
