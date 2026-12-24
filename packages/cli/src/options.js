import { parseArgs } from "node:util";

export const countries = { sa: "Saudi Arabia", eg: "Egypt" };
/** Must match presets/themes.ts; a test checks this. */
export const themes = { emerald: "Green on white", cobalt: "Blue on white, rounder corners", night: "Dark" };
export const languages = { ar: "Arabic", en: "English" };

export const help = `Usage: npx create-ai-ecommerce-kit <folder> [options]

  --country <code>   ${list(countries)}
  --lang <codes>     ${list(languages)}. Separate with commas; the first is the default. Default: ar,en
  --theme <name>     ${list(themes)}. Default: emerald
  --name <text>      Store name
  --yes, -y          Ask nothing and use defaults (needs --country)
  --no-install       Do not run npm install
  --help, --version

Example: npx create-ai-ecommerce-kit my-store --country sa --yes`;

function list(choices) {
  return Object.entries(choices).map(([code, name]) => `${code} (${name})`).join(", ");
}

export class UsageError extends Error {}

export function parseCountry(value) {
  const code = value.trim().toLowerCase();
  if (!Object.hasOwn(countries, code)) throw new UsageError(`Unknown country "${value}". Available: ${list(countries)}`);
  return code;
}

export function parseTheme(value) {
  const name = value.trim().toLowerCase();
  if (!Object.hasOwn(themes, name)) throw new UsageError(`Unknown theme "${value}". Available: ${list(themes)}`);
  return name;
}

export function parseLanguages(value) {
  const codes = [...new Set(value.toLowerCase().split(",").map((v) => v.trim()).filter(Boolean))];
  const unknown = codes.find((code) => !Object.hasOwn(languages, code));
  if (unknown || codes.length === 0) throw new UsageError(`Unknown language "${unknown ?? value}". Available: ${list(languages)}`);
  return codes;
}

export function parseFolder(value) {
  const folder = value.trim();
  if (!folder) throw new UsageError("Enter a folder name.");
  return folder;
}

export function parseOptions(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        country: { type: "string" },
        lang: { type: "string" },
        theme: { type: "string" },
        name: { type: "string" },
        yes: { type: "boolean", short: "y" },
        "no-install": { type: "boolean" },
        help: { type: "boolean", short: "h" },
        version: { type: "boolean", short: "v" },
      },
    });
  } catch (error) {
    throw new UsageError(error.message);
  }
  const { values, positionals } = parsed;
  if (positionals.length > 1) throw new UsageError(`Expected one folder, got: ${positionals.join(", ")}`);
  return {
    folder: positionals[0] === undefined ? undefined : parseFolder(positionals[0]),
    country: values.country === undefined ? undefined : parseCountry(values.country),
    languages: values.lang === undefined ? undefined : parseLanguages(values.lang),
    theme: values.theme === undefined ? undefined : parseTheme(values.theme),
    name: values.name?.trim() || undefined,
    yes: values.yes ?? false,
    install: !values["no-install"],
    help: values.help ?? false,
    version: values.version ?? false,
  };
}
