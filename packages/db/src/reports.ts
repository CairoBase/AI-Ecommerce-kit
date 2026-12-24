import { and, count, desc, eq, gte, lt, notInArray, sql, type SQL } from "drizzle-orm";
import type { Text } from "@kit/core";
import type { Db } from "./client";
import { customers, orderItems, orders, products, variants } from "./schema";

/** Sales are orders placed in the period, including tax and delivery, without cancelled and returned ones. */
const counts = notInArray(orders.status, ["cancelled", "returned"]);

/** Midnight, in the store's time zone, at the start of the day that many days ago. */
const daysAgo = (days: number, timeZone: string) =>
  sql`(date_trunc('day', now() at time zone ${timeZone}) - make_interval(days => ${days}::int)) at time zone ${timeZone}`;

export interface Period {
  /** Number of days, ending today. */
  days: number;
  timeZone: string;
}

export async function salesReport(db: Db, { days, timeZone }: Period) {
  const start = daysAgo(days - 1, timeZone);
  const previousStart = daysAgo(2 * days - 1, timeZone);
  const totals = async (from: SQL, to?: SQL) => {
    const [row] = await db
      .select({
        sales: sql<string>`coalesce(sum(${orders.total}) filter (where ${counts}), 0)`,
        orders: sql<string>`count(*) filter (where ${counts})`,
        placed: count(),
      })
      .from(orders)
      .where(and(gte(orders.createdAt, from), to && lt(orders.createdAt, to)));
    const [people] = await db
      .select({ total: count() })
      .from(customers)
      .where(and(gte(customers.createdAt, from), to && lt(customers.createdAt, to)));
    const sales = Number(row!.sales);
    const kept = Number(row!.orders);
    return {
      sales,
      orders: kept,
      average: kept ? Math.round(sales / kept) : 0,
      lostPercent: row!.placed ? Math.round(((row!.placed - kept) / row!.placed) * 100) : 0,
      newCustomers: people!.total,
    };
  };
  const daily = db.execute<{ day: string; sales: string; orders: string }>(sql`
    select to_char(d, 'YYYY-MM-DD') as day, coalesce(sum(${orders.total}), 0) as sales, count(${orders.id}) as orders
    from generate_series(
      date_trunc('day', now() at time zone ${timeZone}) - make_interval(days => ${days - 1}::int),
      date_trunc('day', now() at time zone ${timeZone}),
      interval '1 day') d
    left join ${orders} on ${orders.createdAt} >= d at time zone ${timeZone}
      and ${orders.createdAt} < (d + interval '1 day') at time zone ${timeZone} and ${counts}
    group by d order by d`) as unknown as Promise<{ rows: { day: string; sales: string; orders: string }[] }>;
  const [current, previous, series] = await Promise.all([totals(start), totals(previousStart, start), daily]);
  return { current, previous, daily: series.rows.map((r) => ({ day: r.day, sales: Number(r.sales), orders: Number(r.orders) })) };
}

export async function topProducts(db: Db, { days, timeZone }: Period, limit = 5) {
  const quantity = sql<string>`sum(${orderItems.quantity})`;
  const rows = await db
    .select({ id: products.id, name: products.name, imageUrl: products.imageUrl, quantity, sales: sql<string>`sum(${orderItems.quantity} * ${orderItems.unitPrice})` })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .innerJoin(variants, eq(orderItems.variantId, variants.id))
    .innerJoin(products, eq(variants.productId, products.id))
    .where(and(counts, gte(orders.createdAt, daysAgo(days - 1, timeZone))))
    .groupBy(products.id)
    .orderBy(desc(quantity), products.slug)
    .limit(limit);
  return rows.map((r) => ({ ...r, name: r.name as Text, quantity: Number(r.quantity), sales: Number(r.sales) }));
}

export async function salesByRegion(db: Db, { days, timeZone }: Period, limit = 6) {
  const total = count();
  return db
    .select({ regionCode: orders.regionCode, orders: total })
    .from(orders)
    .where(and(counts, gte(orders.createdAt, daysAgo(days - 1, timeZone))))
    .groupBy(orders.regionCode)
    .orderBy(desc(total), orders.regionCode)
    .limit(limit);
}
