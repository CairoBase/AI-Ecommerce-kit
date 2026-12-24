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
  const featured = section.image ? undefined : (await listProducts(db(), { inStock: true, limit: 1 })).products[0];
  return (
    <section className="hero">
      <div>
        <h1>{section.title ? t(section.title) : fill(m.tagline, { country: t(store.country.name) })}</h1>
        <p>{section.text ? t(section.text) : fill(m.intro, { tax: taxName })}</p>
        <Link className="button" href={`/${locale}/search`}>{m.continueShopping}</Link>
      </div>
      {section.image && <ProductImage src={section.image} sizes="(min-width: 800px) 28rem, 90vw" first />}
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

/** Adds the language to links inside the store, unless they already have one. */
function localHref(href: string, locale: string) {
  const inside = href.startsWith("/") && !store.locales.includes(href.split(/[/?#]/)[1] ?? "");
  return inside ? `/${locale}${href}` : href;
}

function Banner({ section, locale }: { section: Section<"banner">; locale: string }) {
  const { t } = i18n(locale);
  return (
    <section className="banner">
      {section.image && <ProductImage src={section.image} sizes="(min-width: 800px) 20rem, 90vw" />}
      <div>
        <h2>{t(section.title)}</h2>
        {section.text && <p>{t(section.text)}</p>}
      </div>
      {section.link && <a className="button" href={localHref(section.link.href, locale)}>{t(section.link.label)}</a>}
    </section>
  );
}

export function HomeSections({ sections, locale }: { sections: HomeSection[]; locale: string }) {
  return sections.map((section, index) => !section.hidden && <HomeSectionView key={index} section={section} locale={locale} />);
}

/** To add a section type: describe it in HomeSection, add its case here, and its fields in lib/home.ts and home-editor.tsx. */
function HomeSectionView({ section, locale }: { section: HomeSection; locale: string }): ReactNode {
  switch (section.type) {
    case "hero":
      return <Hero section={section} locale={locale} />;
    case "categories":
      return <CategoryTabs locale={locale} />;
    case "products":
      return <Products section={section} locale={locale} />;
    case "banner":
      return <Banner section={section} locale={locale} />;
    default:
      // A saved home page can still contain a type that was later removed.
      return null;
  }
}
