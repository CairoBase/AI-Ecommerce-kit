import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listCategories, listProducts, productSorts, type ProductSort } from "@kit/db";
import { Filters } from "@/components/filters";
import { pageNumber, Pagination, withQuery } from "@/components/pagination";
import { Price } from "@/components/price";
import { ProductCard } from "@/components/product-card";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";
import { alternates } from "@/lib/site";
import store from "@/store.config";

const PAGE_SIZE = 12;

async function readQuery(searchParams: PageProps<"/[locale]">["searchParams"]) {
  const query = await searchParams;
  const one = (key: string) => (typeof query[key] === "string" && query[key] !== "" ? query[key] : undefined);
  return {
    category: one("category"),
    q: one("q")?.trim().slice(0, 80) || undefined,
    sort: productSorts.find((s) => s === query.sort) ?? ("newest" satisfies ProductSort),
    stock: one("stock") === "1" ? "1" : undefined,
    page: pageNumber(query.page),
  };
}

export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale, m, t } = await pageI18n(params);
  const { category, q } = await readQuery(searchParams);
  if (q) return { title: fill(m.resultsFor, { q }), robots: { index: false } };
  const current = category && (await listCategories(db())).find((c) => c.slug === category);
  return { ...(current ? { title: t(current.name) } : {}), alternates: alternates(locale, current ? `?category=${current.slug}` : "") };
}

export default async function Home({ params, searchParams }: PageProps<"/[locale]">) {
  const { locale, m, t, taxName } = await pageI18n(params);
  const { category, q, sort, stock, page } = await readQuery(searchParams);
  const [categories, { products, total }] = await Promise.all([
    listCategories(db()),
    listProducts(db(), { category, search: q, sort, inStock: stock === "1", limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
  ]);
  const current = categories.find((c) => c.slug === category);
  if (category && !current) notFound();

  const path = `/${locale}`;
  const front = !current && !q && !stock && sort === "newest" && page === 1;
  const featured = front ? products.find((p) => p.imageUrl && p.variants.some((v) => v.stock > 0)) : undefined;
  return (
    <>
      {front && (
        <section className="hero">
          <div>
            <h1>{fill(m.tagline, { country: t(store.country.name) })}</h1>
            <p>{fill(m.intro, { tax: taxName })}</p>
            <a className="button" href="#products">{m.continueShopping}</a>
          </div>
          {featured && (
            <Link href={`${path}/product/${featured.slug}`} className="featured">
              <img src={featured.imageUrl!} alt="" />
              <span>
                <small>{m.featured}</small>
                <b>{t(featured.name)}</b>
                <Price value={featured.variants[0]!} locale={locale} from={featured.variants.length > 1} />
              </span>
            </Link>
          )}
        </section>
      )}
      <nav className="tabs" id="products" aria-label={m.categories}>
        <Link href={path} aria-current={!current && !q ? "page" : undefined}>{m.allProducts}</Link>
        {categories.map((c) => (
          <Link key={c.id} href={withQuery(path, { category: c.slug })} aria-current={c.slug === category ? "page" : undefined}>
            {t(c.name)}
          </Link>
        ))}
      </nav>
      {q ? <h1>{fill(m.resultsFor, { q })}</h1> : !front && <h1>{current ? t(current.name) : m.allProducts}</h1>}
      <div className="toolbar">
        <span className="muted">{fill(m.productCount, { n: total })}</span>
        <Filters key={`${category}|${q}|${sort}|${stock}`} action={path} submit={m.apply}>
          {category && <input type="hidden" name="category" value={category} />}
          {q && <input type="hidden" name="q" value={q} />}
          <label className="check">
            <input type="checkbox" name="stock" value="1" defaultChecked={stock === "1"} /> {m.inStockOnly}
          </label>
          <label>
            <span>{m.sortBy}</span>
            <select name="sort" defaultValue={sort}>
              {productSorts.map((s) => <option key={s} value={s}>{m.sort[s]}</option>)}
            </select>
          </label>
        </Filters>
      </div>
      {products.length === 0 ? (
        <p className="empty">{m.noProducts}</p>
      ) : (
        <div className="grid">
          {products.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
        </div>
      )}
      <Pagination
        locale={locale}
        path={path}
        query={{ category, q, stock, sort: sort === "newest" ? undefined : sort }}
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
      />
    </>
  );
}
