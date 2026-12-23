import { drizzle } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import pg from "pg";
import * as schema from "./schema";

/** Any PostgreSQL driver: node-postgres in the app, PGlite in tests. */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

export function connect(url: string) {
  const pool = new pg.Pool({ connectionString: url });
  const db: Db = drizzle(pool, { schema });
  return { db, close: () => pool.end() };
}
