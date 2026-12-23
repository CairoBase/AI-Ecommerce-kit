// A real PostgreSQL (PGlite) for development, with no installation.
// Each country has its own folder in .data/, because prices are saved in its currency.
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import store from "../store.config";

mkdirSync(".data", { recursive: true });
const db = await PGlite.create(`.data/${store.country.code.toLowerCase()}`);
const server = new PGLiteSocketServer({ db, host: "127.0.0.1", port: 5432, maxConnections: 20 });
await server.start();
console.log("Local " + store.country.name.en + " database ready on 127.0.0.1:5432. Press Ctrl+C to stop.");

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, async () => {
    await server.stop();
    await db.close();
    process.exit(0);
  });
}
