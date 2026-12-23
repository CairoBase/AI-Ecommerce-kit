import type { MetadataRoute } from "next";
import { listCategories, listProducts } from "@kit/db";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/site";
import store from "@/store.config";

export const dynamic = "force-dynamic";

// One sitemap file may list 50,000 addresses.
const MAX = 40_000;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, { products }] = await Promise.all([
    listCategories(db()),
    listProducts(db(), { limit: Math.floor(MAX / store.locales.length) }),
  ]);
  const pages = ["", ...categories.map((c) => `?category=${c.slug}`), ...products.map((p) => `/product/${p.slug}`)];
  return pages.flatMap((page) =>
    store.locales.map((locale) => ({
      url: `${siteUrl()}/${locale}${page}`,
      alternates: { languages: Object.fromEntries(store.locales.map((l) => [l, `${siteUrl()}/${l}${page}`])) },
    })),
  );
}
