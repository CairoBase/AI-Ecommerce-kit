import { sql } from "drizzle-orm";
import { boolean, check, customType, date, index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { orderStatuses, type HomeSection, type Text } from "@kit/core";

// Every money column is an integer in the currency's smallest unit.

export const orderStatus = pgEnum("order_status", orderStatuses);
export const paymentStatus = pgEnum("payment_status", ["unpaid", "paid"]);

const bytea = customType<{ data: Uint8Array }>({ dataType: () => "bytea" });

export const categories = pgTable("categories", {
  id: uuid().primaryKey().defaultRandom(),
  slug: text().notNull().unique(),
  name: jsonb().$type<Text>().notNull(),
});

export const products = pgTable(
  "products",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    categoryId: uuid("category_id").notNull().references(() => categories.id),
    name: jsonb().$type<Text>().notNull(),
    description: jsonb().$type<Text>().notNull(),
    attributes: jsonb().$type<Record<string, string>>().notNull(),
    imageUrl: text("image_url"),
    active: boolean().notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("products_category_idx").on(t.categoryId)],
);

export const variants = pgTable(
  "variants",
  {
    id: uuid().primaryKey().defaultRandom(),
    productId: uuid("product_id").notNull().references(() => products.id),
    sku: text().notNull().unique(),
    label: jsonb().$type<Text>().notNull(),
    price: integer().notNull(),
    /** The price before a sale, or null when not on sale. */
    compareAtPrice: integer("compare_at_price"),
    stock: integer().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("variants_product_idx").on(t.productId),
    check("variants_stock_not_negative", sql`${t.stock} >= 0`),
    check("variants_price_not_negative", sql`${t.price} >= 0`),
    check("variants_compare_at_above_price", sql`${t.compareAtPrice} > ${t.price}`),
  ],
);

/** Uploaded product pictures, served from /images/<id>. */
export const images = pgTable("images", {
  id: uuid().primaryKey().defaultRandom(),
  type: text().notNull(),
  data: bytea().notNull(),
});

export const customers = pgTable("customers", {
  id: uuid().primaryKey().defaultRandom(),
  phone: text().notNull().unique(),
  name: text().notNull(),
  /** Written by staff. Never shown to the customer. */
  staffNote: text("staff_note"),
  // Limits guesses on the order tracking page.
  lookups: integer().notNull().default(0),
  lookupsResetAt: timestamp("lookups_reset_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orders = pgTable(
  "orders",
  {
    /** Random, so it is safe to use in the customer's confirmation link. */
    id: uuid().primaryKey().defaultRandom(),
    number: integer().notNull().unique().generatedAlwaysAsIdentity({ startWith: 1001 }),
    /** Generated once per checkout form, so submitting twice creates one order. */
    checkoutKey: uuid("checkout_key").notNull().unique(),
    customerId: uuid("customer_id").notNull().references(() => customers.id),
    status: orderStatus().notNull().default("pending"),
    paymentStatus: paymentStatus("payment_status").notNull().default("unpaid"),
    paymentProvider: text("payment_provider").notNull(),
    shippingProvider: text("shipping_provider").notNull(),
    currency: text().notNull(),
    subtotal: integer().notNull(),
    shipping: integer().notNull(),
    paymentFee: integer("payment_fee").notNull(),
    total: integer().notNull(),
    taxIncluded: integer("tax_included").notNull(),
    taxRateBps: integer("tax_rate_bps").notNull(),
    // Copied from the form: later changes to the customer must not rewrite old orders.
    customerName: text("customer_name").notNull(),
    phone: text().notNull(),
    regionCode: text("region_code").notNull(),
    address: jsonb().$type<Record<string, string>>().notNull(),
    /** Written by the customer for the courier. */
    note: text(),
    trackingNumber: text("tracking_number"),
    /** Written by staff. Never shown to the customer. */
    staffNote: text("staff_note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("orders_created_idx").on(t.createdAt),
    index("orders_status_idx").on(t.status),
    index("orders_customer_idx").on(t.customerId),
  ],
);

/** When each order reached each status. */
export const orderEvents = pgTable(
  "order_events",
  {
    orderId: uuid("order_id").notNull().references(() => orders.id),
    status: orderStatus().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // An order never returns to an earlier status.
  (t) => [primaryKey({ columns: [t.orderId, t.status] })],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid("order_id").notNull().references(() => orders.id),
    variantId: uuid("variant_id").notNull().references(() => variants.id),
    // Copied from the product at the time of sale.
    sku: text().notNull(),
    name: jsonb().$type<Text>().notNull(),
    label: jsonb().$type<Text>().notNull(),
    unitPrice: integer("unit_price").notNull(),
    quantity: integer().notNull(),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);

/** Published home pages. The newest one whose time has come is live; later ones are scheduled. */
export const homeVersions = pgTable(
  "home_versions",
  {
    id: uuid().primaryKey().defaultRandom(),
    sections: jsonb().$type<HomeSection[]>().notNull(),
    publishAt: timestamp("publish_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("home_versions_publish_idx").on(t.publishAt)],
);

/** Small pieces of admin state, such as the home page draft. The revision grows with each save. */
export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
  revision: integer().notNull().default(1),
});

/** What customers searched for each day. Holds nothing about who searched. */
export const searchTerms = pgTable(
  "search_terms",
  {
    day: date().notNull(),
    /** Normalized, so spelling variants count together. */
    term: text().notNull(),
    /** As last typed, for display. */
    label: text().notNull(),
    searches: integer().notNull().default(1),
    /** Products found the last time. */
    results: integer().notNull(),
  },
  (t) => [primaryKey({ columns: [t.day, t.term] })],
);

/** How many carts reached each step of buying, per day. */
export const funnelCounts = pgTable(
  "funnel_counts",
  {
    day: date().notNull(),
    step: text().$type<"cart" | "checkout" | "order">().notNull(),
    total: integer().notNull().default(1),
  },
  (t) => [primaryKey({ columns: [t.day, t.step] })],
);
