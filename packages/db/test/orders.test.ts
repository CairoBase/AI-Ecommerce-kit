import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { defineStore, type CountryPreset, type StoreConfig } from "@kit/core";
import {
  changeOrderStatus, connect, createProduct, deleteCategory, findOrder, getImage, getOrder, getProduct, listCategories, listOrders,
  listProducts, orderSummary, placeOrder, schema, seedDemo, updateProduct, updateVariant, type Db,
} from "@kit/db";
import { migrationsFolder, runMigrations } from "@kit/db/migrate";
import { cod } from "@kit/payments/cod";
import { electronics } from "@kit/presets/businesses/electronics";
import { themes } from "@kit/presets/themes";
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
  theme: themes.emerald,
  home: [],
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

describe("finding orders", () => {
  it("keeps the history and tracking number", async () => {
    const { id } = await order("ZAD-P20", 1);
    await changeOrderStatus(db, store, id, "confirmed");
    await changeOrderStatus(db, store, id, "shipped", { trackingNumber: "TR1" });
    const saved = (await getOrder(db, id))!;
    expect(saved.trackingNumber).toBe("TR1");
    expect(saved.events.map((e) => e.status)).toEqual(["pending", "confirmed", "shipped"]);
  });
  it("lets the admin search by number, local phone or name, and filter by status", async () => {
    const { number } = await order("ZAD-P20", 1, { phone: "+966511112222", customerName: "Mona 100%" });
    const find = async (filter: Parameters<typeof listOrders>[1]) => (await listOrders(db, filter)).orders.map((o) => o.number);
    for (const search of [String(number), "0511112222", "٠٥١١١١٢٢٢٢", "mona", "100%"]) expect(await find({ search })).toEqual([number]);
    expect(await find({ search: "0511112222", status: "shipped" })).toEqual([]);
    expect(await find({ search: "99999999999999999999" })).toEqual([]);
  });
  it("counts orders and delivered sales", async () => {
    const before = await orderSummary(db);
    const { id, total } = await order("ZAD-P20", 1);
    for (const status of ["confirmed", "shipped", "delivered"] as const) await changeOrderStatus(db, store, id, status);
    const after = await orderSummary(db);
    expect(after.deliveredLast30Days - before.deliveredLast30Days).toBe(total);
    expect(after.byStatus.delivered).toBe((before.byStatus.delivered ?? 0) + 1);
  });
  it("shows an order only with its phone number, and limits guesses", async () => {
    const phone = "+966533334444";
    const { id, number } = await order("ZAD-P20", 1, { phone });
    expect((await findOrder(db, number, phone))?.id).toBe(id);
    expect(await findOrder(db, number, "+966500000000")).toBeNull();
    for (let i = 0; i < 10; i++) expect(await findOrder(db, 1, phone)).toBeNull();
    expect(await findOrder(db, number, phone)).toBeNull();
  });
});

describe("catalog", () => {
  const slugs = async (filter: Parameters<typeof listProducts>[1]) => (await listProducts(db, filter)).products.map((p) => p.slug);

  it("filters by category and searches in both languages", async () => {
    expect(await slugs({ category: "audio" })).toHaveLength(2);
    expect(await slugs({ search: "ميقات" })).toHaveLength(1);
    expect(await slugs({ search: "miqat" })).toHaveLength(1);
    expect(await slugs({ search: "ZAD-P20" })).toHaveLength(1);
    expect(await slugs({ search: "%" })).toHaveLength(0);
    // Field names are not product text.
    expect(await slugs({ search: "warrantyMonths" })).toHaveLength(0);
  });
  it("ignores Arabic spelling differences and needs every word", async () => {
    expect(await slugs({ search: "سَاعه" })).toEqual(await slugs({ search: "ساعة" }));
    expect(await slugs({ search: "ساعه" })).toContain("miqat-watch");
    expect(await slugs({ search: "x2 nura" })).toEqual(["nura-x2-phone"]);
    expect(await slugs({ search: "nura miqat" })).toEqual([]);
  });
  it("sorts by price and pages without repeating or losing products", async () => {
    const all = await listProducts(db, { sort: "price-asc" });
    const prices = all.products.map((p) => p.variants[0]!.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(await slugs({ sort: "price-desc", limit: 1 })).toEqual([all.products.at(-1)!.slug]);
    const pages = [...(await slugs({ limit: 5 })), ...(await slugs({ limit: 5, offset: 5 }))];
    expect(new Set(pages).size).toBe(all.total);
  });
  it("filters by stock", async () => {
    await setStock("ZAD-P20", 0);
    const powerbank = (await slugs({ search: "ZAD-P20" }))[0];
    expect(await slugs({ inStock: true })).not.toContain(powerbank);
    expect(await slugs({ lowStock: true })).toContain(powerbank);
    expect(await slugs({ onSale: true })).toEqual(["nura-tab-11", "rannan-speaker"]);
  });
  it("saves an uploaded picture and removes it when replaced", async () => {
    const [category] = await listCategories(db);
    const input = { slug: "pictured", categoryId: category!.id, name: { en: "P" }, description: { en: "P" }, attributes: {}, imageUrl: null, active: false };
    const picture = { type: "image/png", data: Buffer.from([1, 2, 255]) };
    const { id, imageUrl } = await createProduct(db, input, { sku: "PIC", label: { en: "P" }, price: 100, compareAtPrice: null, stock: 0 }, picture);
    const imageId = imageUrl!.replace("/images/", "");
    expect([...(await getImage(db, imageId))!.data]).toEqual([1, 2, 255]);
    await updateProduct(db, id, { ...input, imageUrl });
    expect(await getImage(db, imageId)).not.toBeNull();
    await updateProduct(db, id, input, picture);
    expect(await getImage(db, imageId)).toBeNull();
    expect((await getProduct(db, { id }))!.imageUrl).toMatch(/^\/images\//);
  });
  it("keeps categories that have products", async () => {
    const [category] = await listCategories(db);
    await expect(deleteCategory(db, category!.id)).rejects.toThrow();
  });
  it("adjusts stock by difference and never below zero", async () => {
    const v = await bySku("ZAD-P20");
    const base = { sku: v.sku, label: v.label, price: v.price, compareAtPrice: null };
    expect(await updateVariant(db, v.id, { ...base, stockChange: 3 })).toBe(true);
    expect(await stock()).toBe(8);
    expect(await updateVariant(db, v.id, { ...base, stockChange: -9 })).toBe(false);
    expect(await stock()).toBe(8);
  });
});
