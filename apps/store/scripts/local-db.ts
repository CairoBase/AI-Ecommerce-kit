import { databaseUrl } from "./env";
import { startLocalDb } from "./start-local-db";

try {
  const stop = await startLocalDb(databaseUrl);
  console.log("Press Ctrl+C to stop.");
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => stop().then(() => process.exit(0)));
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}
