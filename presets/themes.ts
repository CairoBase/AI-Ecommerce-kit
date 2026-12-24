import type { Theme } from "@kit/core";

// Tests check that every pair of text and background colours here is readable (WCAG AA).
export const themes = {
  emerald: {
    ink: "#12211c", muted: "#56645e", paper: "#ffffff", panel: "#edf2ef", panelHover: "#dfe8e3", line: "#d3dcd7", field: "#84918b",
    accent: "#0a6b4d", accentHover: "#07523b", onAccent: "#ffffff",
    sale: "#a43d12", onSale: "#ffffff", bar: "#12211c", onBar: "#ffffff",
    radius: "8px",
  },
  cobalt: {
    ink: "#111827", muted: "#545f71", paper: "#ffffff", panel: "#eef2fb", panelHover: "#dfe6f6", line: "#d5dbe8", field: "#818b9e",
    accent: "#1d4ed8", accentHover: "#1a3fa8", onAccent: "#ffffff",
    sale: "#b4232a", onSale: "#ffffff", bar: "#14245c", onBar: "#ffffff",
    radius: "14px",
  },
  night: {
    dark: true,
    ink: "#f2f4f3", muted: "#a9b3ae", paper: "#111615", panel: "#1c2422", panelHover: "#28322f", line: "#323d39", field: "#75837d",
    accent: "#5fd6a8", accentHover: "#86e3bf", onAccent: "#0b1f17",
    sale: "#ff9a6b", onSale: "#2a1005", bar: "#5fd6a8", onBar: "#0b1f17",
    radius: "4px",
  },
} satisfies Record<string, Theme>;
