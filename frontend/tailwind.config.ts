import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: "#070708",
          900: "#0A0A0B",
          850: "#121214",
          800: "#18181B",
        },
        vermilion: {
          DEFAULT: "#E0231C",
          500: "#E0231C",
          600: "#C01B15",
          700: "#9E1410",
          900: "#4D0C0A",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-onest)",
          "Onest",
          "Geist",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "Geist Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
