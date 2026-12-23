import "server-only";
import { connect, type Db } from "@kit/db";

// Kept on globalThis so development reloads do not open new pools.
const cache = globalThis as unknown as { kitDb?: Db };

export function db(): Db {
  if (!cache.kitDb) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set. Run "npm run setup" first.');
    cache.kitDb = connect(url).db;
  }
  return cache.kitDb;
}
