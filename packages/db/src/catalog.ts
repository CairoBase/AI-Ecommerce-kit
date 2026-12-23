import { and, asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import type { Text } from "@kit/core";
import type { Db } from "./client";
import { categories, products, variants } from "./schema";

export type Product = typeof products.$inferSelect;
export type Variant = typeof variants.$inferSelect;
export type ProductWithVariants = Product & { variants: Variant[] };

async function withVariants(db: Db, rows: Product[]): Promise<ProductWithVariants[]> {
  if (rows.length === 0) return [];
  const all = await db
    .select()
    .from(variants)
    .where(inArray(variants.productId, rows.map((p) => p.id)))
    .orderBy(asc(variants.price), asc(variants.sku));
  return rows.map((p) => ({ ...p, variants: all.filter((v) => v.productId === p.id) }));
}

export function listCategories(db: Db) {
  return db.select().from(categories).orderBy(asc(categories.slug));
}

export async function listProducts(
  db: Db,
  filter: { category?: string; search?: string; includeInactive?: boolean } = {},
) {
  const term = filter.search?.trim().replace(/[\\%_]/g, "\\$&");
  const rows = await db
    .select({ product: products })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(
      and(
        filter.includeInactive ? undefined : eq(products.active, true),
        filter.category ? eq(categories.slug, filter.category) : undefined,
        term
          ? or(ilike(sql`${products.name}::text`, `%${term}%`), ilike(sql`${products.attributes}::text`, `%${term}%`))
          : undefined,
      ),
    )
    .orderBy(desc(products.createdAt), asc(products.slug));
  return withVariants(db, rows.map((r) => r.product));
}

export async function getProduct(db: Db, by: { slug: string } | { id: string }) {
  const rows = await db
    .select()
    .from(products)
    .where("slug" in by ? eq(products.slug, by.slug) : eq(products.id, by.id));
  return (await withVariants(db, rows))[0] ?? null;
}

/** Cart lines with current names, prices and stock. Items no longer on sale are dropped. */
export async function getCartLines(db: Db, items: { variantId: string; quantity: number }[]) {
  if (items.length === 0) return [];
  const rows = await db
    .select({ variant: variants, product: products })
    .from(variants)
    .innerJoin(products, eq(variants.productId, products.id))
    .where(and(eq(products.active, true), inArray(variants.id, items.map((i) => i.variantId))));
  return items.flatMap((item) => {
    const row = rows.find((r) => r.variant.id === item.variantId);
    return row ? [{ ...row, quantity: item.quantity }] : [];
  });
}

export interface ProductInput {
  slug: string;
  categoryId: string;
  name: Text;
  description: Text;
  attributes: Record<string, string>;
  imageUrl: string | null;
  active: boolean;
}
export interface VariantInput {
  sku: string;
  label: Text;
  price: number;
  stock: number;
}

export function createProduct(db: Db, input: ProductInput, variant: VariantInput) {
  return db.transaction(async (tx) => {
    const [product] = await tx.insert(products).values(input).returning();
    await tx.insert(variants).values({ ...variant, productId: product!.id });
    return product!;
  });
}

export async function updateProduct(db: Db, id: string, input: ProductInput) {
  await db.update(products).set(input).where(eq(products.id, id));
}

export async function addVariant(db: Db, productId: string, input: VariantInput) {
  await db.insert(variants).values({ ...input, productId });
}

/**
 * Stock is changed by a difference, not overwritten, so orders placed while
 * the admin form was open are not lost. Returns false if stock would go negative.
 */
export async function updateVariant(
  db: Db,
  id: string,
  input: { sku: string; label: Text; price: number; stockChange: number },
) {
  const updated = await db
    .update(variants)
    .set({ sku: input.sku, label: input.label, price: input.price, stock: sql`${variants.stock} + ${input.stockChange}` })
    .where(and(eq(variants.id, id), sql`${variants.stock} + ${input.stockChange} >= 0`))
    .returning({ id: variants.id });
  return updated.length === 1;
}
