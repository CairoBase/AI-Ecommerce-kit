import { toMinor, type StoreConfig } from "@kit/core";
import type { Db } from "./client";
import { categories, products, variants } from "./schema";

/** Adds the business preset's demo catalogue. Does nothing if the store already has categories. */
export async function seedDemo(db: Db, store: StoreConfig): Promise<number> {
  return db.transaction(async (tx) => {
    if ((await tx.select().from(categories).limit(1)).length > 0) return 0;
    const { demo } = store.business;
    const { currency, demoPriceMultiplier } = store.country;
    const saved = await tx.insert(categories).values(demo.categories).returning();
    for (const { variants: demoVariants, category, ...product } of demo.products) {
      const categoryId = saved.find((c) => c.slug === category)!.id;
      const [row] = await tx.insert(products).values({ ...product, categoryId }).returning();
      await tx.insert(variants).values(
        demoVariants.map((v) => ({ ...v, productId: row!.id, price: toMinor(Math.round(v.price * demoPriceMultiplier * 10) / 10, currency)! })),
      );
    }
    return demo.products.length;
  });
}
