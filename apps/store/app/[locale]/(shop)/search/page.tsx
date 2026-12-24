import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listCategories, productSorts } from "@kit/db";
import { Catalog, type CatalogQuery } from "@/components/catalog";
import { pageNumber } from "@/components/pagination";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";

type Props = PageProps<"/[locale]/search">;

async function read({ params, searchParams }: Props) {
  const { locale, m, t } = await pageI18n(params);
  const input = await searchParams;
  const one = (key: string) => (typeof input[key] === "string" && input[key] !== "" ? input[key] : undefined);
  const query: CatalogQuery = {
    category: one("category"),
    q: one("q")?.trim().slice(0, 80) || undefined,
    sort: productSorts.find((s) => s === input.sort),
    stock: one("stock") === "1" ? "1" : undefined,
    page: pageNumber(input.page),
  };
  const category = query.category && (await listCategories(db())).find((c) => c.slug === query.category);
  if (query.category && !category) notFound();
  return { locale, query, title: query.q ? fill(m.resultsFor, { q: query.q }) : category ? t(category.name) : m.allProducts };
}

// Search engines find products through the category pages and the sitemap instead.
export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await read(props)).title, robots: { index: false } };
}

export default async function SearchPage(props: Props) {
  return <Catalog {...await read(props)} />;
}
