import { describe, expect, it } from "vitest";
import type { Theme } from "@kit/core";
import { themes } from "@kit/presets/themes";

/** WCAG contrast ratio between two #rrggbb colours. */
function contrast(a: string, b: string) {
  const light = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

const text: [keyof Theme, keyof Theme][] = [
  ["ink", "paper"], ["ink", "panel"], ["ink", "panelHover"], ["muted", "paper"], ["muted", "panel"], ["accent", "paper"],
  ["onAccent", "accent"], ["onAccent", "accentHover"], ["sale", "paper"], ["sale", "panel"], ["onSale", "sale"], ["onBar", "bar"], ["paper", "ink"],
];

describe.each(Object.entries<Theme>(themes))("theme %s", (_, theme) => {
  it.each(text)("%s is readable on %s", (front, back) => {
    expect(contrast(String(theme[front]), String(theme[back]))).toBeGreaterThanOrEqual(4.5);
  });
  it("shows the edges of inputs", () => {
    expect(contrast(theme.field, theme.paper)).toBeGreaterThanOrEqual(3);
  });
});
