import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import { normalizeSearch } from "@kit/core";
import type { Db } from "./client";
import type { Period } from "./reports";
import { funnelCounts, searchTerms } from "./schema";

const today = (timeZone: string) => sql`(now() at time zone ${timeZone})::date`;
const firstDay = ({ days, timeZone }: Period) => sql`${today(timeZone)} - ${days - 1}::int`;

/** Different terms kept per day, so automated visits cannot fill the database. */
const TERMS_PER_DAY = 1000;
const KEEP_DAYS = 400;

/** Counts a search. Skips anything that may be personal, such as an email address or phone number. */
export async function recordSearch(db: Db, timeZone: string, query: string, results: number) {
  const label = query.trim().replace(/\s+/g, " ").slice(0, 60);
  const term = normalizeSearch(label);
  if (term.length < 2 || term.includes("@") || term.replace(/\D/g, "").length >= 7) return;
  const day = today(timeZone);
  const counted = await db
    .update(searchTerms)
    .set({ searches: sql`${searchTerms.searches} + 1`, label, results })
    .where(and(eq(searchTerms.day, day), eq(searchTerms.term, term)))
    .returning({ term: searchTerms.term });
  if (counted.length > 0) return;
  if ((await db.$count(searchTerms, eq(searchTerms.day, day))) >= TERMS_PER_DAY) return;
  await db
    .insert(searchTerms)
    .values({ day, term, label, results })
    .onConflictDoUpdate({ target: [searchTerms.day, searchTerms.term], set: { searches: sql`${searchTerms.searches} + 1`, label, results } });
  await db.delete(searchTerms).where(lt(searchTerms.day, sql`${day} - ${KEEP_DAYS}::int`));
}

/** The most frequent searches. With "empty", only those that found nothing the last time. */
export async function topSearches(db: Db, period: Period, { empty = false, limit = 5 } = {}) {
  const searches = sql<string>`sum(${searchTerms.searches})`;
  const results = sql<number>`(array_agg(${searchTerms.results} order by ${searchTerms.day} desc))[1]`;
  const rows = await db
    .select({ term: searchTerms.term, label: sql<string>`(array_agg(${searchTerms.label} order by ${searchTerms.day} desc))[1]`, searches, results })
    .from(searchTerms)
    .where(gte(searchTerms.day, firstDay(period)))
    .groupBy(searchTerms.term)
    .having(empty ? sql`${results} = 0` : undefined)
    .orderBy(desc(searches), searchTerms.term)
    .limit(limit);
  return rows.map((r) => ({ ...r, searches: Number(r.searches) }));
}

export type FunnelStep = (typeof funnelCounts.$inferSelect)["step"];

export async function countStep(db: Db, timeZone: string, step: FunnelStep) {
  await db
    .insert(funnelCounts)
    .values({ day: today(timeZone), step })
    .onConflictDoUpdate({ target: [funnelCounts.day, funnelCounts.step], set: { total: sql`${funnelCounts.total} + 1` } });
}

export async function funnelReport(db: Db, period: Period): Promise<Record<FunnelStep, number>> {
  const rows = await db
    .select({ step: funnelCounts.step, total: sql<string>`sum(${funnelCounts.total})` })
    .from(funnelCounts)
    .where(gte(funnelCounts.day, firstDay(period)))
    .groupBy(funnelCounts.step);
  return { cart: 0, checkout: 0, order: 0, ...Object.fromEntries(rows.map((r) => [r.step, Number(r.total)])) };
}
