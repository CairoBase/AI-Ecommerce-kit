import type { Metadata } from "next";
import Link from "next/link";
import { MAX_QUANTITY } from "@kit/core";
import { getCartLines } from "@kit/db";
import { FreeShipping } from "@/components/free-shipping";
import { ProductImage } from "@/components/product-image";
import { QuantityForm } from "@/components/quantity-form";
import { setQuantity } from "@/lib/actions";
import { readCart } from "@/lib/cart";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/cart">): Promise<Metadata> {
  return { title: (await pageI18n(params)).m.cart };
}

export default async function CartPage({ params }: PageProps<"/[locale]/cart">) {
  const { locale, m, t, money } = await pageI18n(params);
  const cart = await readCart();
  const lines = await getCartLines(db(), cart);
  const subtotal = lines.reduce((sum, l) => sum + l.variant.price * l.quantity, 0);
  const ready = lines.every((l) => l.quantity <= l.variant.stock);
  return (
    <>
      <h1>{m.cart}</h1>
      {lines.length < cart.length && <p className="error">{m.removedItems}</p>}
      {lines.length === 0 ? (
        <>
          <p>{m.cartEmpty}</p>
          <Link className="button" href={`/${locale}`}>{m.continueShopping}</Link>
        </>
      ) : (
        <div className="checkout">
          <ul className="lines">
            {lines.map(({ variant, product, quantity }) => (
              <li key={variant.id}>
                <span className="tile"><ProductImage src={product.imageUrl} sizes="4.5rem" /></span>
                <div>
                  <Link href={`/${locale}/product/${product.slug}`}>{t(product.name)}</Link>
                  <small>{t(variant.label)}</small>
                  {quantity > variant.stock && (
                    <small className="error">
                      {variant.stock === 0 ? m.outOfStock : fill(m.notEnoughStock, { n: variant.stock })}
                    </small>
                  )}
                </div>
                <QuantityForm variantId={variant.id} quantity={quantity} max={Math.min(MAX_QUANTITY, variant.stock)} label={m.quantity} />
                <b className="price">{money(variant.price * quantity)}</b>
                <form action={setQuantity}>
                  <input type="hidden" name="variantId" value={variant.id} />
                  <button className="link" name="quantity" value="0" aria-label={`${m.remove}: ${t(product.name)}`}>{m.remove}</button>
                </form>
              </li>
            ))}
          </ul>
          <aside className="summary">
            <FreeShipping subtotal={subtotal} locale={locale} />
            <dl className="totals">
              <dt className="total">{m.subtotal}</dt>
              <dd className="total">{money(subtotal)}</dd>
            </dl>
            <p className="muted">{m.shippingLater}</p>
            {ready ? (
              <Link className="button" href={`/${locale}/checkout`}>{m.checkout}</Link>
            ) : (
              <button className="button" disabled>{m.checkout}</button>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
