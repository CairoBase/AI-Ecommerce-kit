// Database, migrations, demo products and the development server in one command.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { connect, seedDemo } from "@kit/db";
import { runMigrations } from "@kit/db/migrate";
import store from "../store.config";
import { databaseUrl } from "./env";
import { startLocalDb } from "./start-local-db";

try {
  const stop = await startLocalDb(databaseUrl);
  await runMigrations(databaseUrl);
  const { db, close } = connect(databaseUrl);
  const added = await seedDemo(db, store);
  await close();
  if (added) console.log(`Added ${added} demo products.`);

  const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
  const server = spawn(process.execPath, [next, "dev"], { stdio: "inherit" });
  server.on("exit", (code) => stop().then(() => process.exit(code ?? 0)));
  // Ctrl+C reaches the server too; wait for it to exit, then close the database.
  process.on("SIGINT", () => {});
  process.on("SIGTERM", () => server.kill());
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}
