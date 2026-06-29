/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "hsl(var(--bg) / <alpha-value>)",
        surface: "hsl(var(--surface) / <alpha-value>)",
        surface2: "hsl(var(--surface2) / <alpha-value>)",
        line: "hsl(var(--border) / <alpha-value>)",
        ink: "hsl(var(--text) / <alpha-value>)",
        muted: "hsl(var(--muted) / <alpha-value>)",
        accent: "hsl(var(--accent) / <alpha-value>)",
        cyan: "hsl(var(--cyan) / <alpha-value>)",
        orange: "hsl(var(--orange) / <alpha-value>)",
        success: "hsl(var(--success) / <alpha-value>)",
        danger: "hsl(var(--danger) / <alpha-value>)",
        warning: "hsl(var(--warning) / <alpha-value>)",
      },
      fontFamily: { sans: ["Inter", "system-ui", "Segoe UI", "sans-serif"] },
      boxShadow: {
        card: "0 1px 0 0 hsl(var(--border) / 0.5), 0 14px 34px -22px rgba(0,0,0,0.8)",
        glow: "0 0 0 1px hsl(var(--accent) / 0.4), 0 12px 44px -14px hsl(var(--accent) / 0.45)",
      },
    },
  },
  plugins: [],
};
