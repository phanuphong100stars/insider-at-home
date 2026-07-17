import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "hsl(var(--bg))",
        surface: "hsl(var(--surface))",
        elevated: "hsl(var(--elevated))",
        border: "hsl(var(--border))",
        muted: "hsl(var(--muted))",
        fg: "hsl(var(--fg))",
        accent: "hsl(var(--accent))",
        "accent-fg": "hsl(var(--accent-fg))",
        master: "hsl(var(--master))",
        insider: "hsl(var(--insider))",
        commoner: "hsl(var(--commoner))",
      },
      borderRadius: {
        xl: "1.25rem",
        "2xl": "1.75rem",
        "3xl": "2.25rem",
      },
      boxShadow: {
        soft: "0 8px 30px -8px rgba(0,0,0,0.35)",
        glow: "0 0 40px -8px hsl(var(--accent) / 0.5)",
      },
      fontFamily: {
        sans: ["var(--font-thai)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
