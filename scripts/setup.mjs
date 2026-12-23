// Creates apps/store/.env with random secrets. Never overwrites an existing file.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const target = "apps/store/.env";
if (existsSync(target)) {
  console.log(`${target} already exists; nothing changed.`);
} else {
  const env = readFileSync("apps/store/.env.example", "utf8")
    .replace(/^ADMIN_PASSWORD=.*$/m, `ADMIN_PASSWORD=${randomBytes(12).toString("base64url")}`)
    .replace(/^SESSION_SECRET=.*$/m, `SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
  writeFileSync(target, env, { mode: 0o600 });
  console.log(`Created ${target}. Your admin password is in that file.`);
}
