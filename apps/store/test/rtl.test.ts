import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Arabic runs right to left, so styles must say "start" and "end", never "left" and "right".
const store = path.resolve(import.meta.dirname, "..");
const files = ["app", "components"].flatMap((folder) =>
  readdirSync(path.join(store, folder), { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(css|tsx)$/.test(file))
    .map((file) => path.join(folder, file)),
);

const physical = [
  /\b(margin|padding|border|inset|scroll-margin|scroll-padding)-(left|right)\b/,
  /\b(margin|padding|border|scrollMargin|scrollPadding)(Left|Right)\b/,
  /(^|[\s;{])(left|right)\s*:/,
  /\b(text-align|float|clear|textAlign)["']?\s*:\s*["']?(left|right)\b/,
  /border-(top|bottom)-(left|right)-radius/,
  /translateX\(|translate3d\(|to (left|right)\b/,
];

function problems(source: string) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "))
    .split("\n")
    .flatMap((line, i) => (physical.some((rule) => rule.test(line)) ? [`${i + 1}: ${line.trim()}`] : []));
}

describe("right-to-left", () => {
  it("finds one-sided styles", () => {
    const bad = [".a { margin-left: 1rem; }", ".a { left: 0; }", ".a { text-align: right; }", "style={{ paddingRight: 4 }}", ".a{border-left:0}"];
    for (const line of bad) expect(problems(line), line).toHaveLength(1);
    expect(problems(".a { margin-inline-start: 1rem; text-align: start; inset-inline: 0; }")).toEqual([]);
  });
  it.each(files)("%s works in both directions", (file) => {
    expect(problems(readFileSync(path.join(store, file), "utf8"))).toEqual([]);
  });
});
