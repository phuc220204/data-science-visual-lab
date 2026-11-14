import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg)",
        foreground: "var(--ink)",
        card: {
          DEFAULT: "var(--surface)",
          foreground: "var(--ink)",
        },
        popover: {
          DEFAULT: "var(--surface)",
          foreground: "var(--ink)",
        },
        primary: {
          DEFAULT: "var(--teal)",
          foreground: "var(--surface)",
        },
        secondary: {
          DEFAULT: "var(--mint)",
          foreground: "var(--teal)",
        },
        muted: {
          DEFAULT: "var(--bg)",
          foreground: "var(--muted)",
        },
        accent: {
          DEFAULT: "var(--mint)",
          foreground: "var(--teal)",
        },
        destructive: {
          DEFAULT: "var(--rose)",
          foreground: "var(--surface)",
        },
        border: "var(--line)",
        input: "var(--line)",
        ring: "var(--teal)",
        lab: {
          bg: "#F6F8F7",
          panel: "#FFFFFF",
          panelBorder: "#E2E8E4",
          text: "#172A28",
          muted: "#667571",
          done: "#188F58",
          core: "#A86408",
          focus: "#0F766E",
          pitfall: "#B43F51",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      minHeight: {
        touch: "44px",
      },
      minWidth: {
        touch: "44px",
      },
    },
  },
  plugins: [],
};

export default config;
