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
        background: "var(--background)",
        foreground: "var(--foreground)",
        cream:  "var(--cream)",
        ivory:  "var(--ivory)",
        gold: {
          DEFAULT: "var(--gold)",
          light:   "var(--gold-light)",
        },
        charcoal: "var(--charcoal)",
        muted:    "var(--muted)",

        /* DMC green palette — use directly in classes */
        dmc: {
          747: "var(--dmc-747)",
          503: "var(--dmc-503)",
          163: "var(--dmc-163)",
          561: "var(--dmc-561)",
          319: "var(--dmc-319)",
          500: "var(--dmc-500)",
        },

        /* Semantic accent shorthands */
        accent: {
          light: "var(--accent-light)",
          mid:   "var(--accent-mid)",
          DEFAULT: "var(--accent)",
          dark:  "var(--accent-dark)",
          deep:  "var(--accent-deep)",
          ink:   "var(--accent-ink)",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "Times New Roman", "serif"],
        sans:  ["var(--font-lato)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        widest:      "0.25em",
        "ultra-wide": "0.35em",
      },
    },
  },
  plugins: [],
};
export default config;
