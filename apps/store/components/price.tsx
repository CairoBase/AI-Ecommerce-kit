import type { Variant } from "@kit/db";
import { i18n } from "@/lib/i18n";

type Priced = Pick<Variant, "price" | "compareAtPrice">;

export function discountPercent({ price, compareAtPrice }: Priced): number {
  return compareAtPrice ? Math.floor((1 - price / compareAtPrice) * 100) : 0;
}

export function Price({ value, locale, from }: { value: Priced; locale: string; from?: boolean }) {
  const { m, money } = i18n(locale);
  return (
    <span className={value.compareAtPrice ? "price sale" : "price"}>
      {from && <small>{m.from} </small>}
      {money(value.price)}
      {value.compareAtPrice && (
        <>
          {" "}
          <span className="visually-hidden">{m.priceBefore} </span>
          <s>{money(value.compareAtPrice)}</s>
        </>
      )}
    </span>
  );
}
