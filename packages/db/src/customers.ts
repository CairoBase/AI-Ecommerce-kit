import { count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { latinDigits } from "@kit/core";
import type { Db } from "./client";
import { customers, orders } from "./schema";

const kept = sql`${orders.status} not in ('cancelled', 'returned')`;
const figures = {
  id: customers.id,
  name: customers.name,
  phone: customers.phone,
  staffNote: customers.staffNote,
  createdAt: customers.createdAt,
  orders: count(orders.id),
  spent: sql<string>`coalesce(sum(${orders.total}) filter (where ${kept}), 0)`,
  lost: sql<string>`count(${orders.id}) filter (where not (${kept}))`,
  lastOrderAt: sql<Date | string | null>`max(${orders.createdAt})`,
};

type Row = { spent: string; lost: string; lastOrderAt: Date | string | null };
const clean = <T extends Row>(row: T) => ({
  ...row,
  spent: Number(row.spent),
  lost: Number(row.lost),
  lastOrderAt: row.lastOrderAt === null ? null : new Date(row.lastOrderAt),
});

export const customerSorts = ["recent", "spent", "orders"] as const;
export type CustomerSort = (typeof customerSorts)[number];

/** Matches part of a name, or part of a phone number written locally or internationally. */
export async function listCustomers(db: Db, filter: { search?: string; sort?: CustomerSort; limit?: number; offset?: number } = {}) {
  const term = latinDigits(filter.search ?? "").trim();
  const digits = term.replace(/[\s()+-]/g, "").replace(/^0+/, "");
  const where = term
    ? or(
        ilike(customers.name, `%${term.replace(/[\\%_]/g, "\\$&")}%`),
        /^\d{4,}$/.test(digits) ? ilike(customers.phone, `%${digits}%`) : undefined,
      )
    : undefined;
  const order = { recent: sql`max(${orders.createdAt}) desc nulls last`, spent: desc(figures.spent), orders: desc(count(orders.id)) };
  const rows = await db
    .select(figures)
    .from(customers)
    .leftJoin(orders, eq(orders.customerId, customers.id))
    .where(where)
    .groupBy(customers.id)
    .orderBy(order[filter.sort ?? "recent"], customers.id)
    .limit(filter.limit ?? 100)
    .offset(filter.offset ?? 0);
  const [counted] = await db.select({ total: count() }).from(customers).where(where);
  return { customers: rows.map(clean), total: counted!.total };
}

export async function getCustomer(db: Db, id: string) {
  const [row] = await db
    .select(figures)
    .from(customers)
    .leftJoin(orders, eq(orders.customerId, customers.id))
    .where(eq(customers.id, id))
    .groupBy(customers.id);
  return row ? clean(row) : null;
}

export async function saveCustomerNote(db: Db, id: string, staffNote: string | null) {
  await db.update(customers).set({ staffNote }).where(eq(customers.id, id));
}
