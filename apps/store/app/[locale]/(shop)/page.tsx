import Link from "next/link";
import { listCategories, listProducts } from "@kit/db";
import { ProductCard } from "@/components/product-card";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";
import store from "@/store.config";

export default async function Home({ params, searchParams }: PageProps<"/[locale]">) {
  const { locale, m, t, taxName } = await pageI18n(params);
  const query = await searchParams;
  const category = typeof query.category === "string" ? query.category : undefined;
  const search = typeof query.q === "string" ? query.q.slice(0, 80) : undefined;
  const [categories, products] = await Promise.all([listCategories(db()), listProducts(db(), { category, search })]);
  return (
    <>
      {!category && !search && (
        <section className="intro">
          <h1>{fill(m.tagline, { country: t(store.country.name) })}</h1>
          <p>{fill(m.intro, { tax: taxName })}</p>
        </section>
      )}
      <nav className="tabs">
        <Link href={`/${locale}`} aria-current={!category && !search ? "page" : undefined}>{m.allProducts}</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/${locale}?category=${c.slug}`} aria-current={c.slug === category ? "page" : undefined}>
            {t(c.name)}
          </Link>
        ))}
      </nav>
      {products.length === 0 ? (
        <p>{m.noProducts}</p>
      ) : (
        <div className="grid">
          {products.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
        </div>
      )}
    </>
  );
}
