import { fill, i18n } from "@/lib/i18n";
import store from "@/store.config";

/** How much more to spend for free delivery. Shows nothing if the store does not offer it. */
export function FreeShipping({ subtotal, locale }: { subtotal: number; locale: string }) {
  const { m, money } = i18n(locale);
  const from = store.shipping.freeFrom;
  if (!from) return null;
  const left = from - subtotal;
  const message = left > 0 ? fill(m.untilFree, { amount: money(left) }) : m.freeReached;
  return (
    <div className="free-shipping">
      <p id="free-shipping">{message}</p>
      <progress max={from} value={Math.min(subtotal, from)} aria-labelledby="free-shipping" />
    </div>
  );
}
