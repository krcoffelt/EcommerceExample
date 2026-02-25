import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["ui-serif", "Georgia", "serif"]
      },
      colors: {
        brand: {
          50: "#f4f6ee",
          100: "#e7ead9",
          500: "#64784f",
          700: "#425030",
          900: "#24301b"
        },
        ink: {
          50: "#f7f7f5",
          100: "#efeee8",
          300: "#cbc8bf",
          500: "#79756d",
          700: "#4c4943",
          900: "#1f1e1b"
        }
      },
      boxShadow: {
        soft: "0 10px 30px rgba(31, 30, 27, 0.08)",
        panel: "0 6px 18px rgba(20, 20, 18, 0.07)"
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        rise: "rise 420ms ease-out"
      }
    }
  },
  plugins: []
};

export default config;
