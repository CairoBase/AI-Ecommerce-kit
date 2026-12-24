import type { Theme } from "@kit/core";

/** Turns { panelHover: "#eee" } into "--panel-hover:#eee". */
export function themeCss({ dark, font, ...values }: Theme, selector = ":root"): string {
  const variables = Object.entries({ ...values, ...(font ? { font } : {}) }).map(
    ([name, value]) => `--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${value}`,
  );
  return `${selector}{color-scheme:${dark ? "dark" : "light"};${variables.join(";")}}`;
}
