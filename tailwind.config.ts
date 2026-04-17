import type { Config } from "tailwindcss";

/**
 * Powerplay — "The Blueprint (ShadCN)" design tokens
 * All values taken directly from the Design Document.
 */
const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Lato",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      colors: {
        content: {
          primary: "#071424",
          secondary: "#4b6075",
          tertiary: "#7f90a3",
          brand: "#063194",
          critical: "#992609",
          warning: "#8f5f09",
          success: "#1d660a",
          obsidian: "#770099",
          rose: "#940966",
          brass: "#8f7609",
          inv: { primary: "#ffffff", secondary: "#dae1e8", brand: "#c9d6f5" },
          disabled: {
            brand: "#a0b6eb",
            critical: "#ebafa0",
            warning: "#ebc991",
            success: "#9fd18a",
          },
        },
        surface: {
          default: "#ffffff",
          sunken: "#f7f9fa",
          raised: "#f0f3f7",
          brand: "#e6ecfa",
          critical: "#fae8e3",
          warning: "#faeedc",
          success: "#e9f7e4",
          obsidian: "#f7e8fc",
          rose: "#fce8f6",
          brass: "#fcf8e3",
          inv: { neutral: "#071424", brand: "#063194" },
        },
        stroke: {
          neutral: "#dae1e8",
          brand: "#c9d6f5",
          critical: "#f5d2c9",
          warning: "#f0ddc0",
          success: "#c9e5bc",
        },
        base: {
          brand: "#1a50cc",
          "brand-hover": "#063194",
          critical: "#c73c1a",
          warning: "#c78b20",
          success: "#388a24",
          white: "#ffffff",
        },
        assets: {
          brandLight: "#a0b6eb",
        },
      },
      borderRadius: {
        xs: "2px",
        sm: "4px",
        md: "6px",
        lg: "8px",
      },
      boxShadow: {
        focus: "0 0 0 3px rgba(26, 80, 204, 0.2)",
        "focus-critical": "0 0 0 3px rgba(199, 60, 26, 0.2)",
        md: "0 4px 6px -1px rgba(7, 20, 36, 0.08), 0 2px 4px -2px rgba(7, 20, 36, 0.06)",
        lg: "0 10px 15px -3px rgba(7, 20, 36, 0.10), 0 4px 6px -4px rgba(7, 20, 36, 0.08)",
      },
      fontSize: {
        "heading-l": ["32px", { lineHeight: "40px", letterSpacing: "-0.5px", fontWeight: "700" }],
        "heading-m": ["24px", { lineHeight: "32px", fontWeight: "700" }],
        "heading-s": ["20px", { lineHeight: "28px", fontWeight: "700" }],
        "label-l": ["16px", { lineHeight: "24px", fontWeight: "600" }],
        "label-m": ["14px", { lineHeight: "20px", fontWeight: "600" }],
        "label-s": ["12px", { lineHeight: "16px", fontWeight: "600" }],
        "body-l": ["16px", { lineHeight: "24px", fontWeight: "400" }],
        "body-m": ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "body-s": ["12px", { lineHeight: "16px", fontWeight: "400" }],
        "overline-s": ["12px", { lineHeight: "16px", fontWeight: "600", letterSpacing: "1px" }],
      },
    },
  },
  plugins: [],
};

export default config;
