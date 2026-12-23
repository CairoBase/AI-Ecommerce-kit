import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { defineStore, type CountryPreset, type StoreConfig } from "@kit/core";
import { changeOrderStatus, connect, getOrder, listProducts, placeOrder, schema, seedDemo, updateVariant, type Db } from "@kit/db";
import { migrationsFolder, runMigrations } from "@kit/db/migrate";
import { cod } from "@kit/payments/cod";
import { electronics } from "@kit/presets/businesses/electronics";
import { flatRate } from "@kit/shipping/flat-rate";

// A made-up country, so these tests pass whichever countries are installed.
const testland: CountryPreset = {
  code: "TL",
  name: { en: "Testland" },
  currency: { code: "SAR", decimals: 2 },
  demoPriceMultiplier: 1,
  tax: { name: { en: "VAT" }, rateBps: 1500, source: "https://example.com", reviewedAt: "2026-01-01" },
  phone: { label: { en: "Phone" }, placeholder: "", normalize: (input) => input },
  regionLabel: { en: "Region" },
  regions: [{ code: "NEAR", name: { en: "Near" } }, { code: "UNSERVED", name: { en: "Unserved" } }],
  addressFields: [],
};

const store: StoreConfig = defineStore({
  name: { en: "Test" },
  country: testland,
  business: electronics,
  locales: ["ar", "en"],
  defaultLocale: "ar",
  payments: [cod({ fee: 1500, maxTotal: 500000 })],
  shipping: flatRate({ price: 2500, regions: { "UNSERVED": null } }),
});

let db: Db;
let close: () => Promise<void>;

// PGlite is PostgreSQL in WebAssembly but runs one transaction at a time.
// Set TEST_DATABASE_URL to an EMPTY database to also exercise real concurrency.
beforeAll(async () => {
  const url = process.env.TEST_DATABASE_URL;
  if (url) {
    await runMigrations(url);
    ({ db, close } = connect(url));
  } else {
    const client = new PGlite();
    const lite = drizzle(client, { schema });
    await migrate(lite, { migrationsFolder });
    db = lite;
    close = () => client.close();
  }
  await seedDemo(db, store);
}, 60_000);
afterAll(() => close());

async function bySku(sku: string) {
  const [row] = await db.select().from(schema.variants).where(eq(schema.variants.sku, sku));
  return row!;
}
const setStock = (sku: string, stock: number) =>
  db.update(schema.variants).set({ stock }).where(eq(schema.variants.sku, sku));

async function order(sku: string, quantity: number, change: Partial<Parameters<typeof placeOrder>[2]> = {}) {
  const variant = await bySku(sku);
  return placeOrder(db, store, {
    checkoutKey: randomUUID(),
    items: [{ variantId: variant.id, quantity }],
    customerName: "Test Customer",
    phone: "+966500000000",
    regionCode: "NEAR",
    address: { city: "Riyadh" },
    paymentProvider: "cod",
    expectedTotal: variant.price * quantity + 2500 + 1500,
    ...change,
  });
}

beforeEach(() => setStock("ZAD-P20", 5));
const stock = async () => (await bySku("ZAD-P20")).stock;

describe("placeOrder", () => {
  it("saves server-side totals and takes stock", async () => {
    const placed = await order("ZAD-P20", 2);
    expect(placed).toMatchObject({ status: "pending", paymentStatus: "unpaid", subtotal: 29900, total: 33900, taxIncluded: 4422, currency: "SAR" });
    expect(await stock()).toBe(3);
    expect((await getOrder(db, placed.id))!.items).toMatchObject([{ sku: "ZAD-P20", quantity: 2, unitPrice: 14950 }]);
  });

  it("creates one order when submitted twice, one after the other or together", async () => {
    const checkoutKey = randomUUID();
    const first = await order("ZAD-P20", 1, { checkoutKey });
    expect((await order("ZAD-P20", 1, { checkoutKey })).id).toBe(first.id);
    expect(await stock()).toBe(4);

    await setStock("ZAD-P20", 1);
    const together = randomUUID();
    const [a, b] = await Promise.all([order("ZAD-P20", 1, { checkoutKey: together }), order("ZAD-P20", 1, { checkoutKey: together })]);
    expect(a.id).toBe(b.id);
    expect(await stock()).toBe(0);
  });

  it("never sells more than the stock", async () => {
    const results = await Promise.allSettled(Array.from({ length: 8 }, () => order("ZAD-P20", 1)));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(5);
    expect(await stock()).toBe(0);
  });

  it("gives the stock back when a later check fails", async () => {
    await expect(order("ZAD-P20", 1, { expectedTotal: 1 })).rejects.toMatchObject({ code: "PRICE_CHANGED" });
    await expect(order("ZAD-P20", 1, { regionCode: "UNSERVED" })).rejects.toMatchObject({ code: "REGION_NOT_SERVED" });
    await expect(order("ZAD-P20", 6)).rejects.toMatchObject({ code: "OUT_OF_STOCK" });
    expect(await stock()).toBe(5);
  });

  it("rejects bad input", async () => {
    await expect(order("ZAD-P20", 1, { items: [] })).rejects.toMatchObject({ code: "EMPTY_CART" });
    await expect(order("ZAD-P20", 1, { regionCode: "XX" })).rejects.toMatchObject({ code: "REGION_NOT_SERVED" });
    await expect(order("ZAD-P20", 1, { paymentProvider: "free" })).rejects.toMatchObject({ code: "PAYMENT_UNAVAILABLE" });
    await expect(order("SAF-SB14-1TB", 2)).rejects.toMatchObject({ code: "PAYMENT_UNAVAILABLE" });
    await expect(order("ZAD-P20", -1)).rejects.toThrow(RangeError);
    expect(await stock()).toBe(5);
  });
});

describe("changeOrderStatus", () => {
  it("marks cash on delivery as paid only when delivered", async () => {
    const { id } = await order("ZAD-P20", 1);
    expect((await changeOrderStatus(db, store, id, "confirmed")).paymentStatus).toBe("unpaid");
    expect((await changeOrderStatus(db, store, id, "shipped")).paymentStatus).toBe("unpaid");
    expect((await changeOrderStatus(db, store, id, "delivered")).paymentStatus).toBe("paid");
  });
  it("restocks a cancelled order once", async () => {
    const { id } = await order("ZAD-P20", 2);
    const results = await Promise.allSettled([changeOrderStatus(db, store, id, "cancelled"), changeOrderStatus(db, store, id, "cancelled")]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await stock()).toBe(5);
  });
  it("refuses skipped steps", async () => {
    const { id } = await order("ZAD-P20", 1);
    await expect(changeOrderStatus(db, store, id, "delivered")).rejects.toMatchObject({ code: "INVALID_TRANSITION" });
  });
});

describe("catalog", () => {
  it("filters by category and searches in both languages", async () => {
    expect(await listProducts(db, { category: "audio" })).toHaveLength(2);
    expect(await listProducts(db, { search: "ميقات" })).toHaveLength(1);
    expect(await listProducts(db, { search: "miqat" })).toHaveLength(1);
    expect(await listProducts(db, { search: "%" })).toHaveLength(0);
  });
  it("adjusts stock by difference and never below zero", async () => {
    const v = await bySku("ZAD-P20");
    const base = { sku: v.sku, label: v.label, price: v.price };
    expect(await updateVariant(db, v.id, { ...base, stockChange: 3 })).toBe(true);
    expect(await stock()).toBe(8);
    expect(await updateVariant(db, v.id, { ...base, stockChange: -9 })).toBe(false);
    expect(await stock()).toBe(8);
  });
});
