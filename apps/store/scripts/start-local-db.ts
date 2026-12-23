// A real PostgreSQL (PGlite) for development, with no installation.
// Each country has its own folder in .data/, because prices are saved in its currency.
import { mkdirSync } from "node:fs";
import { createServer } from "node:net";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import store from "../store.config";

function portIsFree(port: number) {
  return new Promise<boolean>((resolve) => {
    const probe = createServer();
    probe.once("error", () => resolve(false));
    probe.listen(port, "127.0.0.1", () => probe.close(() => resolve(true)));
  });
}

export async function startLocalDb(databaseUrl: string) {
  const url = new URL(databaseUrl);
  const port = Number(url.port || 5432);
  if (!["127.0.0.1", "localhost"].includes(url.hostname)) {
    throw new Error("DATABASE_URL points to another server. The local database only runs on 127.0.0.1.");
  }
  if (!(await portIsFree(port))) {
    throw new Error(`Port ${port} is in use. Stop the other database, or change the port in DATABASE_URL in apps/store/.env.`);
  }
  mkdirSync(".data", { recursive: true });
  const db = await PGlite.create(`.data/${store.country.code.toLowerCase()}`);
  const server = new PGLiteSocketServer({ db, host: "127.0.0.1", port, maxConnections: 20 });
  await server.start();
  console.log(`Local ${store.country.name.en} database ready on 127.0.0.1:${port}.`);
  return async () => {
    await server.stop();
    await db.close();
  };
}
