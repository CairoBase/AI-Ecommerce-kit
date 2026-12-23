// Copies the kit into template/, ready to be published with this package.
// Runs before "npm pack" and "npm publish".
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../..", import.meta.url));

const include = [
  "apps/store",
  "packages",
  "presets",
  "scripts",
  ".gitignore",
  "AGENTS.md",
  "CLAUDE.md",
  "LICENSE",
  "docker-compose.yml",
  "package.json",
  "tsconfig.base.json",
  "tsconfig.json",
  "vitest.config.ts",
];
const exclude = ["packages/cli/", "apps/store/examples/", "apps/store/store.config.ts"];

/** The store.config.ts each country starts from. */
const configs = { sa: "apps/store/store.config.ts", eg: "apps/store/examples/egypt.config.ts" };

export function buildTemplate(target) {
  rmSync(target, { recursive: true, force: true });
  // Asking git for the list keeps ignored files, such as .env and local databases, out of the package.
  const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ...include], {
    cwd: root,
    encoding: "utf8",
  })
    .split("\0")
    .filter((file) => file && existsSync(path.join(root, file)) && !exclude.some((e) => file.startsWith(e)));
  const copy = (from, to) => {
    mkdirSync(path.dirname(path.join(target, to)), { recursive: true });
    copyFileSync(path.join(root, from), path.join(target, to));
  };
  // npm leaves .gitignore files out of packages, so it travels under another name.
  for (const file of files) copy(file, file === ".gitignore" ? "_gitignore" : file);
  for (const [country, file] of Object.entries(configs)) copy(file, `_configs/${country}.ts`);
  return files.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const count = buildTemplate(fileURLToPath(new URL("../template", import.meta.url)));
  console.log(`Copied ${count} files into template/.`);
}
