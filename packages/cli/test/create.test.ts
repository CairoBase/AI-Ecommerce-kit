import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { themes } from "@kit/presets/themes";
// @ts-expect-error plain JavaScript
import { createStore, packageName } from "../src/create.js";
// @ts-expect-error plain JavaScript
import { parseOptions, themes as offered } from "../src/options.js";
// @ts-expect-error plain JavaScript
import { buildTemplate } from "../src/template.js";

let temp: string;
let template: string;
beforeAll(() => {
  temp = mkdtempSync(path.join(tmpdir(), "kit-cli-"));
  template = path.join(temp, "template");
  buildTemplate(template);
});
afterAll(() => rmSync(temp, { recursive: true, force: true }));

function filesIn(folder: string) {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => path.relative(folder, path.join(f.parentPath, f.name)).replaceAll("\\", "/"));
}

describe("template", () => {
  it("holds no secrets, databases or build output", () => {
    const files = filesIn(template);
    expect(files.length).toBeGreaterThan(50);
    expect(files.filter((f) => /(^|\/)(\.env|\.data|\.next|node_modules)(\/|$)/.test(f))).toEqual([]);
    expect(files).toContain("apps/store/.env.example");
  });
});

describe("createStore", () => {
  let n = 0;
  const create = (options: object) => {
    const folder = path.join(temp, `store-${++n}`);
    createStore({ template, folder, country: "sa", languages: ["ar", "en"], ...options });
    return { folder, read: (file: string) => readFileSync(path.join(folder, file), "utf8"), files: filesIn(folder) };
  };

  it.each([
    ["sa", "eg", "SAR"],
    ["eg", "sa", "EGP"],
  ])("keeps only %s", (country, other, currency) => {
    const { read, files } = create({ country });
    expect(read("apps/store/store.config.ts")).toContain(`@kit/presets/countries/${country}"`);
    expect(read(`presets/countries/${country}.ts`)).toContain(currency);
    expect(files.filter((f) => f.includes(`/${other}.`))).toEqual([]);
    // Nothing left behind may import the country that was removed.
    for (const file of files.filter((f) => /\.tsx?$/.test(f))) expect(read(file)).not.toContain(`countries/${other}"`);
    expect(files.filter((f) => f.startsWith("_") || f.startsWith("packages/cli") || f.includes("/examples/"))).toEqual([]);
    expect(files).toContain(".gitignore");
    expect(files).toContain("LICENSE");
  });

  it("sets the theme, and offers every theme there is", () => {
    expect(Object.keys(offered)).toEqual(Object.keys(themes));
    expect(create({ theme: "night" }).read("apps/store/store.config.ts")).toContain("theme: themes.night,");
  });

  it("sets one language", () => {
    const english = create({ languages: ["en"] });
    expect(english.files).not.toContain("packages/locales/ar.ts");
    expect(english.read("packages/locales/index.ts")).not.toContain("ar");
    expect(english.read("apps/store/store.config.ts")).toMatch(/locales: \["en"\],\s+defaultLocale: "en"/);
    expect(create({ languages: ["ar"] }).read("packages/locales/index.ts")).toContain("= { ar }");
  });

  it("writes the store name as text, whatever it contains", () => {
    const name = 'Ali\'s "Best" $& } ${x} \\ متجر';
    expect(create({ name }).read("apps/store/store.config.ts")).toContain(`name: { ar: ${JSON.stringify(name)}, en: ${JSON.stringify(name)} }`);
  });

  it("never writes into a folder that has files", () => {
    const { folder } = create({});
    writeFileSync(path.join(folder, "README.md"), "mine");
    expect(() => createStore({ template, folder, country: "sa", languages: ["ar"] })).toThrow(/not empty/);
    expect(readFileSync(path.join(folder, "README.md"), "utf8")).toBe("mine");
  });

  it("makes a valid package name", () => {
    expect(packageName("My Store!")).toBe("my-store");
    expect(packageName("متجر")).toBe("store");
  });
});

describe("options", () => {
  it("reads flags", () => {
    expect(parseOptions(["shop", "--country", "EG", "--lang", "en,ar,en", "-y", "--no-install"])).toMatchObject({
      folder: "shop", country: "eg", languages: ["en", "ar"], yes: true, install: false,
    });
  });
  it("explains what is available", () => {
    expect(() => parseOptions(["--country", "fr"])).toThrow(/sa \(Saudi Arabia\), eg \(Egypt\)/);
    expect(() => parseOptions(["--theme", "pink"])).toThrow(/Available: emerald/);
    expect(() => parseOptions(["--lang", "xx"])).toThrow(/Available/);
    expect(() => parseOptions(["--country", "constructor"])).toThrow(/Unknown/);
    expect(() => parseOptions(["a", "b"])).toThrow(/one folder/);
    expect(() => parseOptions(["--wat"])).toThrow();
  });
  it("does not hang or guess when nobody can answer", () => {
    const bin = fileURLToPath(new URL("../bin/create.js", import.meta.url));
    const run = spawnSync(process.execPath, [bin, path.join(temp, "none")], { encoding: "utf8", input: "", timeout: 20_000 });
    expect(run.status).toBe(1);
    expect(run.stderr).toContain("--country");
    expect(existsSync(path.join(temp, "none"))).toBe(false);
  });
});
