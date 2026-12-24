import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { LOW_STOCK, toMajor } from "@kit/core";
import { getProduct, listCategories, listProducts } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { Price } from "@/components/price";
import { ProductImage } from "@/components/product-image";
import { ProductCard } from "@/components/product-card";
import { addToCart } from "@/lib/actions";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";
import { alternates, siteUrl } from "@/lib/site";
import store from "@/store.config";

// Built on the first visit, then served from the cache. Admin changes refresh it at once.
export const revalidate = 300;
export const generateStaticParams = () => [];

const load = cache(async (slug: string) => {
  const product = await getProduct(db(), { slug });
  if (!product?.active) notFound();
  return product;
});

export async function generateMetadata({ params }: PageProps<"/[locale]/product/[slug]">): Promise<Metadata> {
  const { locale, t } = await pageI18n(params);
  const { slug } = await params;
  const product = await load(slug);
  return {
    title: t(product.name),
    description: t(product.description),
    alternates: alternates(locale, `/product/${slug}`),
    openGraph: { title: t(product.name), description: t(product.description), images: product.imageUrl ? [product.imageUrl] : [] },
  };
}

export default async function ProductPage({ params }: PageProps<"/[locale]/product/[slug]">) {
  const { locale, m, t, money, taxName } = await pageI18n(params);
  const product = await load((await params).slug);
  const firstAvailable = product.variants.find((v) => v.stock > 0);
  const category = (await listCategories(db())).find((c) => c.id === product.categoryId);
  const { products: related } = await listProducts(db(), { category: category?.slug, excludeId: product.id, inStock: true, limit: 4 });
  // Lets search engines show the price and availability.
  const structured = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: t(product.name),
    description: t(product.description),
    ...(product.imageUrl ? { image: new URL(product.imageUrl, siteUrl()).href } : {}),
    ...(product.attributes.brand ? { brand: { "@type": "Brand", name: product.attributes.brand } } : {}),
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      price: toMajor(v.price, store.country.currency),
      priceCurrency: store.country.currency.code,
      availability: `https://schema.org/${v.stock > 0 ? "InStock" : "OutOfStock"}`,
    })),
  };
  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
    <nav className="crumbs" aria-label={m.categories}>
      <Link href={`/${locale}/search`}>{m.allProducts}</Link>
      {category && <Link href={`/${locale}/c/${category.slug}`}>{t(category.name)}</Link>}
    </nav>
    <article className="product">
      <div className="tile"><ProductImage src={product.imageUrl} alt={t(product.name)} sizes="(min-width: 800px) 24rem, 72vw" first /></div>
      <div>
        <h1>{t(product.name)}</h1>
        <p>{t(product.description)}</p>
        <ActionForm action={addToCart} submit={firstAvailable ? m.addToCart : m.outOfStock} success={<>{m.added}. <Link href={`/${locale}/cart`}>{m.viewCart}</Link></>} disabled={!firstAvailable}>
          <fieldset>
            <legend>{m.options}</legend>
            {product.variants.map((v) => (
              <label key={v.id} className="choice">
                <input type="radio" name="variantId" value={v.id} required disabled={v.stock === 0} defaultChecked={v.id === firstAvailable?.id} />
                <span>
                  {t(v.label)}
                  {v.stock === 0 ? (
                    <small>{m.outOfStock}</small>
                  ) : (
                    v.stock <= LOW_STOCK && <small className="error">{fill(m.onlyLeft, { n: v.stock })}</small>
                  )}
                </span>
                <Price value={v} locale={locale} />
              </label>
            ))}
            <small>{fill(m.taxIncluded, { tax: taxName })}</small>
          </fieldset>
          <label className="short">
            {m.quantity}
            <select name="quantity" defaultValue="1">
              {[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
        </ActionForm>
        <ul className="assurances">
          {store.shipping.freeFrom && <li>{fill(m.freeFromAmount, { amount: money(store.shipping.freeFrom) })}</li>}
          {store.payments.map((p) => <li key={p.id}>{t(p.name)}</li>)}
        </ul>
        <h2>{m.specs}</h2>
        <dl className="specs">
          {store.business.attributes.map(
            (a) =>
              product.attributes[a.key] && (
                <div key={a.key}>
                  <dt>{t(a.label)}</dt>
                  <dd><bdi>{product.attributes[a.key]}</bdi></dd>
                </div>
              ),
          )}
        </dl>
      </div>
    </article>
    {related.length > 0 && (
      <section className="related">
        <h2>{m.related}</h2>
        <div className="grid">{related.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}</div>
      </section>
    )}
    </>
  );
}
