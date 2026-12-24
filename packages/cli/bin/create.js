#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { checkFolder, createStore } from "../src/create.js";
import { countries, help, languages, parseCountry, parseFolder, parseLanguages, parseOptions, parseTheme, themes, UsageError } from "../src/options.js";

const template = fileURLToPath(new URL("../template", import.meta.url));

/** Asks until the answer is valid. An empty answer takes the default. */
async function ask(prompt, question, fallback, parse) {
  for (;;) {
    const answer = (await prompt.question(`${question} (${fallback}): `)).trim() || fallback;
    try {
      return parse(answer);
    } catch (error) {
      if (!(error instanceof UsageError)) throw error;
      console.log(error.message);
    }
  }
}

async function complete(options) {
  if (options.yes || !process.stdin.isTTY) {
    if (!options.country) throw new UsageError(`Choose a country with --country: ${Object.keys(countries).join(" or ")}`);
    return { folder: "my-store", languages: ["ar", "en"], ...defined(options) };
  }
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  prompt.on("SIGINT", () => {
    console.log("\nCancelled. Nothing was created.");
    process.exit(130);
  });
  const choices = (all) => Object.entries(all).map(([code, name]) => `${code} = ${name}`).join(", ");
  try {
    const folder =
      options.folder ??
      (await ask(prompt, "Folder", "my-store", (value) => {
        checkFolder(parseFolder(value));
        return parseFolder(value);
      }));
    checkFolder(folder);
    const country = options.country ?? (await ask(prompt, `Country: ${choices(countries)}`, "sa", parseCountry));
    const chosen = options.languages ?? (await ask(prompt, `Languages: ${choices(languages)}`, "ar,en", parseLanguages));
    const theme = options.theme ?? (await ask(prompt, `Theme: ${choices(themes)}`, "emerald", parseTheme));
    const name = options.name ?? ((await prompt.question("Store name (Electronics Store): ")).trim() || undefined);
    return { ...options, folder, country, languages: chosen, theme, name };
  } finally {
    prompt.close();
  }
}

function defined(object) {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined));
}

async function main() {
  const options = parseOptions(process.argv.slice(2));
  if (options.help) return console.log(help);
  if (options.version) return console.log(JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version);

  const chosen = await complete(options);
  if (!existsSync(template)) throw new UsageError('Run "npm run prepack -w create-ai-ecommerce-kit" first.');
  const target = createStore({ template, ...chosen });
  console.log(`\nCreated ${target}`);
  console.log(`  Country    ${countries[chosen.country]}`);
  console.log(`  Languages  ${chosen.languages.map((l) => languages[l]).join(", ")}`);
  console.log(`  Theme      ${chosen.theme ?? "emerald"}`);
  console.log("  Business   Electronics");
  console.log("  Payment    Cash on delivery");
  console.log("  Shipping   Flat rate\n");

  const setup = spawnSync(process.execPath, ["scripts/setup.mjs"], { cwd: target, stdio: "inherit" });
  if (setup.status !== 0) throw new Error("Could not create apps/store/.env.");

  let installed = false;
  if (chosen.install) {
    console.log("\nInstalling packages...");
    // One fixed string: Windows can only start npm through a shell.
    installed = spawnSync("npm install --no-fund --no-audit", { cwd: target, stdio: "inherit", shell: true }).status === 0;
  }

  const folder = path.relative(process.cwd(), target) || ".";
  console.log("\nNext:");
  if (folder !== ".") console.log(`  cd ${/\s/.test(folder) ? `"${folder}"` : folder}`);
  if (!installed) console.log("  npm install");
  console.log("  npm run dev:local\n");
  console.log("Then open http://localhost:3000. AI tools: read AGENTS.md first.");
  if (chosen.install && !installed) {
    console.error("\nnpm install failed. The store was created; run npm install again.");
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error instanceof UsageError ? error.message : error);
  process.exit(1);
});
