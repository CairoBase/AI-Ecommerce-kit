import { databaseUrl } from "./env";
import { connect, seedDemo } from "@kit/db";
import store from "../store.config";

const { db, close } = connect(databaseUrl);
const count = await seedDemo(db, store);
await close();
console.log(count ? `Added ${count} demo products.` : "The store already has data; nothing added.");
