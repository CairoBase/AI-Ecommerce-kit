import { and, asc, count, desc, eq, inArray, lte, ne, sql, type AnyColumn, type SQL } from "drizzle-orm";
import { LOW_STOCK, normalizeSearch, searchFrom, searchTo, type Text } from "@kit/core";
import type { Db } from "./client";
import { categories, images, products, variants } from "./schema";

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

export interface CategoryInput {
  slug: string;
  name: Text;
}

export async function createCategory(db: Db, input: CategoryInput) {
  await db.insert(categories).values(input);
}

export async function updateCategory(db: Db, id: string, input: CategoryInput) {
  await db.update(categories).set(input).where(eq(categories.id, id));
}

/** Fails with a foreign key error while products still use the category. */
export async function deleteCategory(db: Db, id: string) {
  await db.delete(categories).where(eq(categories.id, id));
}

export const productSorts = ["newest", "price-asc", "price-desc"] as const;
export type ProductSort = (typeof productSorts)[number];

export interface ProductFilter {
  category?: string;
  search?: string;
  inStock?: boolean;
  lowStock?: boolean;
  onSale?: boolean;
  includeInactive?: boolean;
  /** Only products hidden from the store. Needs includeInactive. */
  onlyInactive?: boolean;
  /** Leaves this product out, for "you may also like". */
  excludeId?: string;
  sort?: ProductSort;
  limit?: number;
  offset?: number;
}

const values = (column: AnyColumn) => sql`(select string_agg(value, ' ') from jsonb_each_text(${column}))`;
const searchText = sql`translate(lower(concat_ws(' ', ${values(products.name)}, ${values(products.attributes)}, ${values(categories.name)},
  (select string_agg(${variants.sku}, ' ') from ${variants} where ${variants.productId} = ${products.id}))), ${searchFrom}, ${searchTo})`;
const lowestPrice = sql`(select min(${variants.price}) from ${variants} where ${variants.productId} = ${products.id})`;
const hasVariant = (condition: SQL) =>
  sql`exists (select 1 from ${variants} where ${variants.productId} = ${products.id} and ${condition})`;

/** One page of products, and how many match in total. Every word of the search must match. */
export async function listProducts(db: Db, filter: ProductFilter = {}) {
  const words = normalizeSearch(filter.search ?? "").split(/\s+/).filter(Boolean).slice(0, 8);
  const where = and(
    filter.includeInactive ? undefined : eq(products.active, true),
    filter.onlyInactive ? eq(products.active, false) : undefined,
    filter.category ? eq(categories.slug, filter.category) : undefined,
    filter.excludeId ? ne(products.id, filter.excludeId) : undefined,
    filter.inStock ? hasVariant(sql`${variants.stock} > 0`) : undefined,
    filter.lowStock ? hasVariant(sql`${variants.stock} <= ${LOW_STOCK}`) : undefined,
    filter.onSale ? hasVariant(sql`${variants.compareAtPrice} is not null and ${variants.stock} > 0`) : undefined,
    ...words.map((word) => sql`${searchText} like ${`%${word.replace(/[\\%_]/g, "\\$&")}%`}`),
  );
  const order = { newest: desc(products.createdAt), "price-asc": sql`${lowestPrice} asc`, "price-desc": sql`${lowestPrice} desc` };
  const rows = await db
    .select({ product: products })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(where)
    .orderBy(order[filter.sort ?? "newest"], asc(products.slug))
    .limit(filter.limit ?? 100)
    .offset(filter.offset ?? 0);
  const [counted] = await db
    .select({ total: count() })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(where);
  return { products: await withVariants(db, rows.map((r) => r.product)), total: counted!.total };
}

/** Variants of visible products that are nearly or fully sold out. */
export async function countLowStock(db: Db): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(variants)
    .innerJoin(products, eq(variants.productId, products.id))
    .where(and(eq(products.active, true), lte(variants.stock, LOW_STOCK)));
  return row!.total;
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
  compareAtPrice: number | null;
  stock: number;
}
export interface ImageInput {
  type: string;
  data: Uint8Array;
}

const imagePath = (id: string) => `/images/${id}`;

/** Saves an uploaded picture, if there is one, and returns the link to store with the product. */
async function saveImage(db: Db, imageUrl: string | null, image?: ImageInput) {
  if (!image) return imageUrl;
  const [saved] = await db.insert(images).values(image).returning({ id: images.id });
  return imagePath(saved!.id);
}

export async function getImage(db: Db, id: string) {
  const [image] = await db.select().from(images).where(eq(images.id, id));
  return image ?? null;
}

export function createProduct(db: Db, input: ProductInput, variant: VariantInput, image?: ImageInput) {
  return db.transaction(async (tx) => {
    const imageUrl = await saveImage(tx, input.imageUrl, image);
    const [product] = await tx.insert(products).values({ ...input, imageUrl }).returning();
    await tx.insert(variants).values({ ...variant, productId: product!.id });
    return product!;
  });
}

export function updateProduct(db: Db, id: string, input: ProductInput, image?: ImageInput) {
  return db.transaction(async (tx) => {
    const [before] = await tx.select().from(products).where(eq(products.id, id)).for("update");
    const imageUrl = await saveImage(tx, input.imageUrl, image);
    await tx.update(products).set({ ...input, imageUrl }).where(eq(products.id, id));
    // Remove the uploaded picture this one replaced, unless another product shows it.
    const old = before?.imageUrl;
    if (old && old !== imageUrl && old.startsWith(imagePath(""))) {
      const [used] = await tx.select({ id: products.id }).from(products).where(eq(products.imageUrl, old)).limit(1);
      if (!used) await tx.delete(images).where(sql`${images.id}::text = ${old.slice(imagePath("").length)}`);
    }
  });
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
  { stockChange, ...input }: Partial<Omit<VariantInput, "stock">> & { stockChange: number },
) {
  const updated = await db
    .update(variants)
    .set({ ...input, stock: sql`${variants.stock} + ${stockChange}` })
    .where(and(eq(variants.id, id), sql`${variants.stock} + ${stockChange} >= 0`))
    .returning({ id: variants.id });
  return updated.length === 1;
}

/** Changes several prices and stock levels, or none: returns false if any stock would go negative. */
export async function updateVariants(db: Db, changes: { id: string; price?: number; stockChange: number }[]) {
  class Conflict extends Error {}
  try {
    await db.transaction(async (tx) => {
      // The same order as in placeOrder, so the two cannot deadlock.
      for (const { id, ...change } of [...changes].sort((a, b) => (a.id < b.id ? -1 : 1)))
        if (!(await updateVariant(tx, id, change))) throw new Conflict();
    });
    return true;
  } catch (error) {
    if (error instanceof Conflict) return false;
    throw error;
  }
}

export async function setProductsActive(db: Db, ids: string[], active: boolean) {
  if (ids.length > 0) await db.update(products).set({ active }).where(inArray(products.id, ids));
}

/** Makes a hidden copy with no stock. The suffix keeps its link name and SKUs unique. */
export function duplicateProduct(db: Db, id: string, suffix: string) {
  return db.transaction(async (tx) => {
    const product = await getProduct(tx, { id });
    if (!product) return null;
    const { id: _, createdAt, variants: rows, ...copy } = product;
    const [saved] = await tx.insert(products).values({ ...copy, slug: `${copy.slug.slice(0, 90)}-${suffix}`, active: false }).returning();
    if (rows.length > 0)
      await tx.insert(variants).values(
        rows.map(({ id: _, createdAt, ...v }) => ({ ...v, productId: saved!.id, sku: `${v.sku.slice(0, 54)}-${suffix}`, stock: 0 })),
      );
    return saved!;
  });
}

/** Saves a picture that belongs to no product, such as one on the home page, and returns its link. */
export async function addImage(db: Db, image: ImageInput): Promise<string> {
  return (await saveImage(db, null, image))!;
}

export async function countVisible(db: Db, slugs: string[]): Promise<number> {
  const [row] = await db.select({ total: count() }).from(products).where(and(eq(products.active, true), inArray(products.slug, slugs)));
  return row!.total;
}
