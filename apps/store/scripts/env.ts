import { existsSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Run "npm run setup" first.');
  process.exit(1);
}
export const databaseUrl = process.env.DATABASE_URL;
