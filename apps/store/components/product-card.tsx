import Link from "next/link";
import type { ProductWithVariants } from "@kit/db";
import { i18n } from "@/lib/i18n";
import store from "@/store.config";
import { ProductImage } from "./product-image";
import { discountPercent, Price } from "./price";

export function ProductCard({ product, locale }: { product: ProductWithVariants; locale: string }) {
  const { m, t } = i18n(locale);
  // Variants arrive cheapest first.
  const [cheapest] = product.variants;
  const inStock = product.variants.some((v) => v.stock > 0);
  const discount = cheapest ? discountPercent(cheapest) : 0;
  return (
    <Link href={`/${locale}/product/${product.slug}`} className={inStock ? "card" : "card sold-out"}>
      <span className="tile">
        <ProductImage src={product.imageUrl} sizes="(min-width: 800px) 18rem, 45vw" />
        {!inStock ? <span className="badge">{m.outOfStock}</span> : discount > 0 && <span className="badge sale"><bdi>−{discount}%</bdi></span>}
      </span>
      <b>{t(product.name)}</b>
      <span className="muted spec">
        {store.business.cardAttributes
          .map((key) => product.attributes[key])
          .filter(Boolean)
          .map((value) => (
            <bdi key={value}>{value}</bdi>
          ))}
      </span>
      {cheapest && <Price value={cheapest} locale={locale} from={product.variants.some((v) => v.price > cheapest.price)} />}
    </Link>
  );
}
