import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { defineStore, type CountryPreset, type StoreConfig } from "@kit/core";
import {
  cancelHome, changeOrderStatus, changeSetting, connect, countStep, createProduct, deleteCategory, duplicateProduct, findOrder, funnelReport,
  getCustomer, getHome, getImage, getOrder, getProduct, getSetting, listCategories, listOrders,
  listCustomers, listHomeVersions, listProducts, orderSummary, placeOrder, publishHome, recordSearch, salesByRegion, salesReport, saveSetting, schema, seedDemo,
  topProducts, topSearches, updateProduct, updateVariant, updateVariants, type Db,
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
  timeZone: "Asia/Riyadh",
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

describe("reports", () => {
  const period = { days: 7, timeZone: "Asia/Riyadh" };
  it("counts sales without cancelled orders, and compares with the days before", async () => {
    const before = await salesReport(db, period);
    const { total } = await order("ZAD-P20", 2);
    const cancelled = await order("ZAD-P20", 1);
    await changeOrderStatus(db, store, cancelled.id, "cancelled");
    const old = await order("ZAD-P20", 1);
    await db.update(schema.orders).set({ createdAt: new Date(Date.now() - 8 * 86_400_000) }).where(eq(schema.orders.id, old.id));
    const after = await salesReport(db, period);
    expect(after.current.sales - before.current.sales).toBe(total);
    expect(after.current.orders - before.current.orders).toBe(1);
    expect(after.previous.sales - before.previous.sales).toBe(old.total);
    expect(after.daily).toHaveLength(7);
    expect(after.daily.reduce((sum, d) => sum + d.sales, 0)).toBe(after.current.sales);
    expect(after.daily.at(-1)!.sales - before.daily.at(-1)!.sales).toBe(total);
  });
  it("starts each day at midnight in the store's time zone", async () => {
    const placed = await order("ZAD-P20", 1);
    const today = (await salesReport(db, period)).daily.at(-1)!.day;
    // Riyadh is three hours ahead, so 21:30 UTC the day before is already today there.
    const lateUtc = new Date(Date.parse(`${today}T00:30:00Z`) - 3 * 3_600_000);
    await db.update(schema.orders).set({ createdAt: lateUtc }).where(eq(schema.orders.id, placed.id));
    const inRiyadh = (await salesReport(db, period)).daily.at(-1)!.orders;
    await db.update(schema.orders).set({ createdAt: new Date(lateUtc.getTime() - 3_600_000) }).where(eq(schema.orders.id, placed.id));
    expect((await salesReport(db, period)).daily.at(-1)!.orders).toBe(inRiyadh - 1);
  });
  it("ranks products and regions", async () => {
    await setStock("ZAD-P20", 100);
    await order("ZAD-P20", 30);
    const [top] = await topProducts(db, period);
    expect(top!.name.en).toBeTruthy();
    expect(top!.quantity).toBeGreaterThanOrEqual(30);
    expect((await salesByRegion(db, period))[0]!.regionCode).toBe("NEAR");
  });
});

describe("customers", () => {
  it("adds up what each customer kept, and finds them by local phone", async () => {
    const phone = "+966577778888";
    const { total } = await order("ZAD-P20", 1, { phone, customerName: "Huda" });
    const cancelled = await order("ZAD-P20", 1, { phone, customerName: "Huda" });
    await changeOrderStatus(db, store, cancelled.id, "cancelled");
    const { customers, total: found } = await listCustomers(db, { search: "0577778888" });
    expect(found).toBe(1);
    expect(customers[0]).toMatchObject({ name: "Huda", orders: 2, lost: 1, spent: total });
    expect((await getCustomer(db, customers[0]!.id))!.lastOrderAt).toBeInstanceOf(Date);
    expect((await listOrders(db, { customerId: customers[0]!.id })).total).toBe(2);
  });
  it("sorts by amount, not by its digits", async () => {
    const spent = (await listCustomers(db, { sort: "spent" })).customers.map((c) => c.spent);
    expect(spent).toEqual([...spent].sort((a, b) => b - a));
  });
});

describe("home page", () => {
  it("shows the newest version whose time has come", async () => {
    expect(await getHome(db)).toBeNull();
    await publishHome(db, [{ type: "categories" }]);
    await publishHome(db, [{ type: "hero" }], new Date(Date.now() + 3_600_000));
    expect((await getHome(db))!.sections).toEqual([{ type: "categories" }]);
    const [scheduled, live] = await listHomeVersions(db);
    expect([scheduled!.scheduled, live!.scheduled]).toEqual([true, false]);
    expect(await cancelHome(db, live!.id)).toBe(false);
    await db.update(schema.homeVersions).set({ publishAt: new Date() }).where(eq(schema.homeVersions.id, scheduled!.id));
    expect((await getHome(db))!.sections).toEqual([{ type: "hero" }]);
  });
  it("does not overwrite a draft changed in another window", async () => {
    expect(await saveSetting(db, "draft", [1], 0)).toBe(1);
    expect(await saveSetting(db, "draft", [2], 0)).toBeNull();
    expect(await saveSetting(db, "draft", [2], 1)).toBe(2);
    expect(await saveSetting(db, "draft", [3], 1)).toBeNull();
    expect(await saveSetting(db, "draft", [3])).toBe(3);
  });
});

describe("quick changes", () => {
  it("changes all rows or none", async () => {
    const [a, b] = [await bySku("ZAD-P20"), await bySku("RAN-S1")];
    expect(await updateVariants(db, [{ id: a.id, price: 14000, stockChange: 1 }, { id: b.id, price: b.price, stockChange: -b.stock - 1 }])).toBe(false);
    expect(await bySku("ZAD-P20")).toEqual(a);
    expect(await updateVariants(db, [{ id: a.id, price: 14000, stockChange: 1 }])).toBe(true);
    expect(await bySku("ZAD-P20")).toMatchObject({ price: 14000, stock: a.stock + 1, sku: a.sku });
    await updateVariants(db, [{ id: a.id, price: a.price, stockChange: -1 }]);
  });
  it("copies a product as hidden and without stock", async () => {
    const source = (await getProduct(db, { slug: "nura-x2-phone" }))!;
    const { id } = (await duplicateProduct(db, source.id, "k1"))!;
    const copy = (await getProduct(db, { id }))!;
    expect(copy).toMatchObject({ slug: "nura-x2-phone-k1", active: false, name: source.name });
    expect(copy.variants).toHaveLength(source.variants.length);
    expect(copy.variants.every((v) => v.stock === 0)).toBe(true);
  });
});

describe("visits", () => {
  const timeZone = "Asia/Riyadh";
  const period = { days: 7, timeZone };
  it("counts spelling variants together and lists searches that found nothing", async () => {
    await recordSearch(db, timeZone, "ساعة", 1);
    await recordSearch(db, timeZone, " ساعه ", 1);
    await recordSearch(db, timeZone, "Camera", 0);
    expect(await topSearches(db, period)).toMatchObject([{ label: "ساعه", searches: 2, results: 1 }, { label: "Camera", searches: 1, results: 0 }]);
    expect((await topSearches(db, period, { empty: true })).map((s) => s.label)).toEqual(["Camera"]);
    // Once the product is sold, the term is no longer missing.
    await recordSearch(db, timeZone, "camera", 3);
    expect(await topSearches(db, period, { empty: true })).toEqual([]);
  });
  it("does not keep contact details", async () => {
    const before = await db.$count(schema.searchTerms);
    for (const private_ of ["mona@example.com", "0501234567", "٠٥٠ ١٢٣ ٤٥٦٧", "a", ""]) await recordSearch(db, timeZone, private_, 0);
    expect(await db.$count(schema.searchTerms)).toBe(before);
  });
  it("adds up steps within the period", async () => {
    for (const step of ["cart", "cart", "checkout"] as const) await countStep(db, timeZone, step);
    await db.insert(schema.funnelCounts).values({ day: "2020-01-01", step: "cart", total: 50 });
    expect(await funnelReport(db, period)).toEqual({ cart: 2, checkout: 1, order: 0 });
  });
  it("keeps both changes when two windows save together", async () => {
    await Promise.all(["a", "b"].map((item) => changeSetting<string[]>(db, "list", [], (list) => [...list, item])));
    expect((await getSetting<string[]>(db, "list"))!.value.sort()).toEqual(["a", "b"]);
  });
});
