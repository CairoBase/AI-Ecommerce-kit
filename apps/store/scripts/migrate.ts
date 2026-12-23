import { databaseUrl } from "./env";
import { runMigrations } from "@kit/db/migrate";

await runMigrations(databaseUrl);
console.log("Database is up to date.");
