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
        tiko: {
          bg: "#F7F7F5",
          page: "#EAEAE6",
          surface: "#FFFFFF",
          border: "#1E293B",
          shadow: "#1E293B",
          text: "#1E293B",
          muted: "#64748B",
          soft: "#94A3B8",
          sky: {
            DEFAULT: "#1CB0F6",
            dark: "#1899D6",
            soft: "#E5F6FD",
          },
          gold: {
            DEFAULT: "#FFC800",
            dark: "#E5A400",
            soft: "#FFF9E6",
          },
          mint: {
            DEFAULT: "#58CC02",
            dark: "#46A302",
            soft: "#EEFBE6",
          },
          coral: {
            DEFAULT: "#FF4B4B",
            dark: "#D93636",
            soft: "#FFEDED",
          },
          purple: {
            DEFAULT: "#CE82FF",
            dark: "#A568CC",
            soft: "#F8EEFF",
          },
        },
        // Alias kubo-* to tiko-* for clean backwards compatibility
        kubo: {
          bg: "#F7F7F5",
          page: "#EAEAE6",
          surface: "#FFFFFF",
          border: "#1E293B",
          shadow: "#1E293B",
          text: "#1E293B",
          muted: "#64748B",
          soft: "#94A3B8",
          blue: {
            DEFAULT: "#1CB0F6",
            dark: "#1899D6",
            soft: "#E5F6FD",
          },
          yellow: {
            DEFAULT: "#FFC800",
            dark: "#E5A400",
            soft: "#FFF9E6",
          },
          green: {
            DEFAULT: "#58CC02",
            dark: "#46A302",
            soft: "#EEFBE6",
          },
          coral: {
            DEFAULT: "#FF4B4B",
            dark: "#D93636",
            soft: "#FFEDED",
          },
          purple: {
            DEFAULT: "#CE82FF",
            dark: "#A568CC",
            soft: "#F8EEFF",
          },
        },
      },
      fontFamily: {
        nunito: ["var(--font-nunito)", "Nunito", "sans-serif"],
        fredoka: ["var(--font-fredoka)", "Fredoka", "sans-serif"],
      },
      borderRadius: {
        "xl": "16px",
        "2xl": "22px",
        "3xl": "32px",
      },
      boxShadow: {
        "3d-sm": "0 2px 0 var(--tw-shadow-color, #1E293B)",
        "3d": "0 4px 0 var(--tw-shadow-color, #1E293B)",
        "3d-lg": "0 6px 0 var(--tw-shadow-color, #1E293B)",
      },
    },
  },
  plugins: [],
};

export default config;
