import Link from "next/link";
import type { ProductWithVariants } from "@kit/db";
import { i18n } from "@/lib/i18n";
import store from "@/store.config";

export function ProductCard({ product, locale }: { product: ProductWithVariants; locale: string }) {
  const { m, t, money } = i18n(locale);
  const prices = product.variants.map((v) => v.price);
  const lowest = Math.min(...prices);
  const inStock = product.variants.some((v) => v.stock > 0);
  return (
    <Link href={`/${locale}/product/${product.slug}`} className="card">
      <span className="tile">{product.imageUrl && <img src={product.imageUrl} alt="" loading="lazy" />}</span>
      <b>{t(product.name)}</b>
      <span className="muted spec">
        {store.business.cardAttributes
          .map((key) => product.attributes[key])
          .filter(Boolean)
          .map((value) => (
            <bdi key={value}>{value}</bdi>
          ))}
      </span>
      <span className="price">
        {Math.max(...prices) > lowest && <small>{m.from} </small>}
        {money(lowest)}
      </span>
      {!inStock && <span className="error">{m.outOfStock}</span>}
    </Link>
  );
}
