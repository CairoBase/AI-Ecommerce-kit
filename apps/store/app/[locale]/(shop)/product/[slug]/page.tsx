import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getProduct } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { addToCart } from "@/lib/actions";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";
import store from "@/store.config";

const load = cache(async (slug: string) => {
  const product = await getProduct(db(), { slug });
  if (!product?.active) notFound();
  return product;
});

export async function generateMetadata({ params }: PageProps<"/[locale]/product/[slug]">): Promise<Metadata> {
  const { t } = await pageI18n(params);
  const { slug } = await params;
  const product = await load(slug);
  return {
    title: t(product.name),
    description: t(product.description),
    alternates: { languages: Object.fromEntries(store.locales.map((l) => [l, `/${l}/product/${slug}`])) },
  };
}

export default async function ProductPage({ params }: PageProps<"/[locale]/product/[slug]">) {
  const { m, t, money, taxName } = await pageI18n(params);
  const product = await load((await params).slug);
  const firstAvailable = product.variants.find((v) => v.stock > 0);
  return (
    <article className="product">
      <div className="tile">{product.imageUrl && <img src={product.imageUrl} alt={t(product.name)} />}</div>
      <div>
        <h1>{t(product.name)}</h1>
        <p>{t(product.description)}</p>
        <ActionForm action={addToCart} submit={firstAvailable ? m.addToCart : m.outOfStock} success={m.added} disabled={!firstAvailable}>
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
                    v.stock <= 5 && <small className="error">{fill(m.onlyLeft, { n: v.stock })}</small>
                  )}
                </span>
                <b className="price">{money(v.price)}</b>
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
  );
}
