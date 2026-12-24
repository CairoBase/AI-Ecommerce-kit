import Link from "next/link";
import type { ReactNode } from "react";
import type { HomeSection } from "@kit/core";
import { listProducts } from "@kit/db";
import { db } from "@/lib/db";
import { fill, i18n } from "@/lib/i18n";
import store from "@/store.config";
import { CategoryTabs } from "./category-tabs";
import { Price } from "./price";
import { ProductCard } from "./product-card";
import { ProductImage } from "./product-image";

type Section<T extends HomeSection["type"]> = Extract<HomeSection, { type: T }>;

async function Hero({ section, locale }: { section: Section<"hero">; locale: string }) {
  const { m, t, taxName } = i18n(locale);
  const { products } = await listProducts(db(), { inStock: true, limit: 1 });
  const featured = products[0];
  return (
    <section className="hero">
      <div>
        <h1>{section.title ? t(section.title) : fill(m.tagline, { country: t(store.country.name) })}</h1>
        <p>{section.text ? t(section.text) : fill(m.intro, { tax: taxName })}</p>
        <Link className="button" href={`/${locale}/search`}>{m.continueShopping}</Link>
      </div>
      {featured && (
        <Link href={`/${locale}/product/${featured.slug}`} className="featured">
          <ProductImage src={featured.imageUrl} sizes="12rem" first />
          <span>
            <small>{m.featured}</small>
            <b>{t(featured.name)}</b>
            <Price value={featured.variants[0]!} locale={locale} from={featured.variants.length > 1} />
          </span>
        </Link>
      )}
    </section>
  );
}

async function Products({ section, locale }: { section: Section<"products">; locale: string }) {
  const { m, t } = i18n(locale);
  const { category, sale, limit = 8 } = section;
  const { products, total } = await listProducts(db(), { category, onSale: sale, limit });
  if (products.length === 0) return null;
  return (
    <section className="products">
      <div className="head">
        <h2>{section.title ? t(section.title) : sale ? m.onSale : m.newest}</h2>
        {total > products.length && !sale && <Link href={`/${locale}/${category ? `c/${category}` : "search"}`}>{m.viewAll}</Link>}
      </div>
      <div className="grid">{products.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}</div>
    </section>
  );
}

function Banner({ section, locale }: { section: Section<"banner">; locale: string }) {
  const { t } = i18n(locale);
  return (
    <section className="banner">
      <div>
        <h2>{t(section.title)}</h2>
        {section.text && <p>{t(section.text)}</p>}
      </div>
      {section.link && <a className="button" href={section.link.href}>{t(section.link.label)}</a>}
    </section>
  );
}

/** To add a section type, describe it in HomeSection (packages/core/src/types.ts) and add its case here. */
export function HomeSectionView({ section, locale }: { section: HomeSection; locale: string }): ReactNode {
  switch (section.type) {
    case "hero":
      return <Hero section={section} locale={locale} />;
    case "categories":
      return <CategoryTabs locale={locale} />;
    case "products":
      return <Products section={section} locale={locale} />;
    case "banner":
      return <Banner section={section} locale={locale} />;
  }
}
