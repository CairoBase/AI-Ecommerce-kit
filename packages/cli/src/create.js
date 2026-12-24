import { cpSync, existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { countries, languages as languageNames, UsageError } from "./options.js";

/** Replaces text that must be there, so a change in the kit cannot silently break this command. */
function replace(source, pattern, value) {
  if (!pattern.test(source)) throw new Error(`Template problem: ${pattern} not found`);
  return source.replace(pattern, () => value);
}

function edit(file, change) {
  writeFileSync(file, change(readFileSync(file, "utf8").replace(/\r\n/g, "\n")));
}

export function packageName(folder) {
  return (
    path
      .basename(path.resolve(folder))
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "store"
  );
}

/** Throws unless the folder is new or empty. Existing files are never overwritten. */
export function checkFolder(folder) {
  if (existsSync(folder) && readdirSync(folder).length > 0) {
    throw new UsageError(`"${folder}" is not empty. Choose a new folder.`);
  }
}

export function createStore({ template, folder, country, languages, name, theme = "emerald" }) {
  checkFolder(folder);
  const target = path.resolve(folder);
  const at = (...parts) => path.join(target, ...parts);
  cpSync(template, target, { recursive: true });

  renameSync(at("_gitignore"), at(".gitignore"));
  renameSync(at("_configs", `${country}.ts`), at("apps/store/store.config.ts"));
  rmSync(at("_configs"), { recursive: true });

  for (const other of Object.keys(countries).filter((c) => c !== country)) {
    rmSync(at("presets/countries", `${other}.ts`));
    rmSync(at("presets/test", `${other}.test.ts`));
  }

  // English stays on disk: it defines the list of texts and is the fallback.
  if (!languages.includes("ar")) rmSync(at("packages/locales/ar.ts"));
  const imports = languages.map((l) => (l === "en" ? "" : `import { ${l} } from "./${l}";\n`)).join("");
  const english = languages.includes("en") ? "import { en, type Messages }" : "import type { Messages }";
  writeFileSync(
    at("packages/locales/index.ts"),
    `${imports}${english} from "./en";\n\nexport const messages: Record<string, Messages> = { ${languages.join(", ")} };\n`,
  );

  edit(at("apps/store/store.config.ts"), (source) => {
    source = source.replace(/^\/\/ To open an Egyptian store.*\n/m, "");
    source = replace(source, /locales: \[.*?\]/, `locales: ${JSON.stringify(languages).replaceAll(",", ", ")}`);
    source = replace(source, /defaultLocale: ".*?"/, `defaultLocale: ${JSON.stringify(languages[0])}`);
    source = replace(source, /theme: themes\.\w+/, `theme: themes.${theme}`);
    if (name) {
      const names = languages.map((l) => `${l}: ${JSON.stringify(name)}`).join(", ");
      source = replace(source, /name: \{.*?\}/, `name: { ${names} }`);
    }
    return source;
  });

  edit(at("package.json"), (source) => {
    const { license, ...manifest } = JSON.parse(source);
    return `${JSON.stringify({ ...manifest, name: packageName(folder) }, null, 2)}\n`;
  });

  writeFileSync(at("README.md"), readme({ title: name ?? packageName(folder), country, languages }));
  return target;
}

function readme({ title, country, languages }) {
  return `# ${title}

An online store for ${countries[country]}, in ${languages.map((l) => languageNames[l]).join(" and ")}. Built with Next.js and PostgreSQL.

## Start

\`\`\`sh
npm install
npm run setup
npm run dev:local
\`\`\`

Open http://localhost:3000. The admin is at http://localhost:3000/admin, and its password is in \`apps/store/.env\`.

## Before launch

- Replace the example fees and shipping prices in \`apps/store/store.config.ts\`, and set \`demo\` to \`false\`.
- Replace the demo products and categories in the admin. Uploaded pictures are kept in the database.
- Set \`DATABASE_URL\`, \`ADMIN_PASSWORD\`, \`SESSION_SECRET\` and \`SITE_URL\` (the public address) on your server, then run \`npm run db:migrate\`, \`npm run build\` and \`npm start\`. Serve the store over HTTPS.
- Have an accountant check the tax rate for your products. Tax invoices are not included.

[AGENTS.md](AGENTS.md) maps the code for developers and AI tools.

Created with [AI Ecommerce Kit](https://github.com/CairoBase/AI-Ecommerce-kit) by [CairoBase](https://cairobase.com).
`;
}
