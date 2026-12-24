import { and, desc, eq, gt, lte, sql } from "drizzle-orm";
import type { HomeSection } from "@kit/core";
import type { Db } from "./client";
import { homeVersions, settings } from "./schema";

export async function getSetting<T>(db: Db, key: string) {
  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  return row ? { value: row.value as T, revision: row.revision } : null;
}

/**
 * Saves a value and returns its new revision. With "expected", returns null instead of
 * overwriting a change made in another window. Use 0 for a value never saved before.
 */
export async function saveSetting(db: Db, key: string, value: unknown, expected?: number): Promise<number | null> {
  const insert = db.insert(settings).values({ key, value });
  const next = { value, revision: sql`${settings.revision} + 1` };
  const [row] =
    expected === undefined
      ? await insert.onConflictDoUpdate({ target: settings.key, set: next }).returning()
      : expected === 0
        ? await insert.onConflictDoNothing().returning()
        : await db.update(settings).set(next).where(and(eq(settings.key, key), eq(settings.revision, expected))).returning();
  return row?.revision ?? null;
}

/** The live home page, or null when none was ever published. */
export async function getHome(db: Db) {
  const [row] = await db
    .select()
    .from(homeVersions)
    .where(lte(homeVersions.publishAt, sql`now()`))
    .orderBy(desc(homeVersions.publishAt))
    .limit(1);
  return row ?? null;
}

export async function getHomeVersion(db: Db, id: string) {
  const [row] = await db.select().from(homeVersions).where(eq(homeVersions.id, id));
  return row ?? null;
}

/** Newest first, starting with scheduled ones. */
export async function listHomeVersions(db: Db, limit = 20) {
  return db
    .select({ id: homeVersions.id, publishAt: homeVersions.publishAt, scheduled: sql<boolean>`${homeVersions.publishAt} > now()` })
    .from(homeVersions)
    .orderBy(desc(homeVersions.publishAt))
    .limit(limit);
}

/** Goes live at once, or at the given time. */
export async function publishHome(db: Db, sections: HomeSection[], publishAt?: Date) {
  await db.insert(homeVersions).values({ sections, publishAt });
}

/** Removes a version that is not live yet. Returns false if it already is. */
export async function cancelHome(db: Db, id: string) {
  const removed = await db
    .delete(homeVersions)
    .where(and(eq(homeVersions.id, id), gt(homeVersions.publishAt, sql`now()`)))
    .returning({ id: homeVersions.id });
  return removed.length === 1;
}

/** Reads a value, changes it and saves it, trying again when another window saved in between. */
export async function changeSetting<T>(db: Db, key: string, initial: T, change: (value: T) => T): Promise<T> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const saved = await getSetting<T>(db, key);
    const next = change(saved?.value ?? initial);
    if ((await saveSetting(db, key, next, saved?.revision ?? 0)) !== null) return next;
  }
  throw new Error(`"${key}" keeps changing`);
}
