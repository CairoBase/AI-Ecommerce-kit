import { and, desc, eq, gte, sql } from "drizzle-orm";
import { calculateTotals, nextStatuses, OrderError, restocks, type OrderStatus, type StoreConfig } from "@kit/core";
import type { Db } from "./client";
import { customers, orderItems, orders, products, variants } from "./schema";

export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;

export interface PlaceOrderInput {
  checkoutKey: string;
  items: { variantId: string; quantity: number }[];
  customerName: string;
  phone: string;
  regionCode: string;
  address: Record<string, string>;
  paymentProvider: string;
  /** The total the customer saw. The order is refused if it no longer matches. */
  expectedTotal: number;
}

class DuplicateCheckout extends Error {}

async function findByCheckoutKey(db: Db, key: string) {
  const [order] = await db.select().from(orders).where(eq(orders.checkoutKey, key));
  return order ?? null;
}

/** Creates the order and takes the stock in one transaction. Safe to call twice with the same checkoutKey. */
export async function placeOrder(db: Db, store: StoreConfig, input: PlaceOrderInput): Promise<Order> {
  const existing = await findByCheckoutKey(db, input.checkoutKey);
  if (existing) return existing;
  try {
    return await createOrder(db, store, input);
  } catch (error) {
    // A simultaneous submit may have won, possibly by taking the last item.
    if (error instanceof DuplicateCheckout || error instanceof OrderError) {
      const winner = await findByCheckoutKey(db, input.checkoutKey);
      if (winner) return winner;
    }
    throw error;
  }
}

function createOrder(db: Db, store: StoreConfig, input: PlaceOrderInput) {
  const quantities = new Map<string, number>();
  for (const { variantId, quantity } of input.items) {
    if (!Number.isInteger(quantity) || quantity < 1) throw new RangeError("Quantity must be a positive integer");
    quantities.set(variantId, (quantities.get(variantId) ?? 0) + quantity);
  }
  if (quantities.size === 0) throw new OrderError("EMPTY_CART");
  const payment = store.payments.find((p) => p.id === input.paymentProvider);
  if (!payment) throw new OrderError("PAYMENT_UNAVAILABLE");
  if (!store.country.regions.some((r) => r.code === input.regionCode)) throw new OrderError("REGION_NOT_SERVED");

  return db.transaction(async (tx) => {
    const lines = [];
    // Always lock variants in the same order, so two orders cannot deadlock.
    for (const [variantId, quantity] of [...quantities].sort(([a], [b]) => (a < b ? -1 : 1))) {
      const [variant] = await tx
        .update(variants)
        .set({ stock: sql`${variants.stock} - ${quantity}` })
        .where(and(eq(variants.id, variantId), gte(variants.stock, quantity)))
        .returning();
      if (!variant) throw new OrderError("OUT_OF_STOCK");
      const [product] = await tx.select().from(products).where(eq(products.id, variant.productId));
      if (!product?.active) throw new OrderError("OUT_OF_STOCK");
      lines.push({ variantId, quantity, unitPrice: variant.price, sku: variant.sku, name: product.name, label: variant.label });
    }

    const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
    const shipping = store.shipping.quote({ regionCode: input.regionCode, subtotal });
    if (shipping === null) throw new OrderError("REGION_NOT_SERVED");
    const taxRateBps = store.country.tax.rateBps;
    const totals = calculateTotals({ lines, shipping, paymentFee: payment.fee, taxRateBps });
    if (totals.total !== input.expectedTotal) throw new OrderError("PRICE_CHANGED");
    if (payment.maxTotal !== undefined && totals.total > payment.maxTotal) throw new OrderError("PAYMENT_UNAVAILABLE");

    const [customer] = await tx
      .insert(customers)
      .values({ phone: input.phone, name: input.customerName })
      .onConflictDoUpdate({ target: customers.phone, set: { name: input.customerName } })
      .returning();
    const [order] = await tx
      .insert(orders)
      .values({
        ...totals,
        taxRateBps,
        checkoutKey: input.checkoutKey,
        customerId: customer!.id,
        paymentProvider: payment.id,
        shippingProvider: store.shipping.id,
        currency: store.country.currency.code,
        customerName: input.customerName,
        phone: input.phone,
        regionCode: input.regionCode,
        address: input.address,
      })
      .onConflictDoNothing({ target: orders.checkoutKey })
      .returning();
    if (!order) throw new DuplicateCheckout();
    await tx.insert(orderItems).values(lines.map((l) => ({ ...l, orderId: order.id })));
    return order;
  });
}

export async function getOrder(db: Db, id: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, id));
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id)).orderBy(orderItems.sku);
  return { ...order, items };
}

export function listOrders(db: Db, limit = 100) {
  return db.select().from(orders).orderBy(desc(orders.number)).limit(limit);
}

export function changeOrderStatus(db: Db, store: StoreConfig, id: string, to: OrderStatus) {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, id)).for("update");
    if (!order) throw new OrderError("NOT_FOUND");
    if (!nextStatuses(order.status).includes(to)) throw new OrderError("INVALID_TRANSITION");

    if (restocks(to)) {
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, id)).orderBy(orderItems.variantId);
      for (const item of items) {
        await tx
          .update(variants)
          .set({ stock: sql`${variants.stock} + ${item.quantity}` })
          .where(eq(variants.id, item.variantId));
      }
    }
    const provider = store.payments.find((p) => p.id === order.paymentProvider);
    const paid = to === "delivered" && provider?.settlesOn === "delivery";
    const [updated] = await tx
      .update(orders)
      .set({ status: to, ...(paid ? { paymentStatus: "paid" as const } : {}) })
      .where(eq(orders.id, id))
      .returning();
    return updated!;
  });
}
