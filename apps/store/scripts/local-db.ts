// A real PostgreSQL (PGlite) for development, with no installation. Data is kept in .data/.
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

mkdirSync(".data", { recursive: true });
const db = await PGlite.create(".data/db");
const server = new PGLiteSocketServer({ db, host: "127.0.0.1", port: 5432, maxConnections: 20 });
await server.start();
console.log("Local database ready on 127.0.0.1:5432. Press Ctrl+C to stop.");

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, async () => {
    await server.stop();
    await db.close();
    process.exit(0);
  });
}
