import type { Totals } from "@kit/core";
import store from "@/store.config";
import { fill, i18n } from "@/lib/i18n";

export function TotalsList({ totals, locale }: { totals: Totals; locale: string }) {
  const { m, money, taxName } = i18n(locale);
  return (
    <dl className="totals">
      <dt>{m.subtotal}</dt>
      <dd>{money(totals.subtotal)}</dd>
      <dt>{m.shipping}</dt>
      <dd>{totals.shipping === 0 ? m.free : money(totals.shipping)}</dd>
      {totals.paymentFee > 0 && (
        <>
          <dt>{m.paymentFee}</dt>
          <dd>{money(totals.paymentFee)}</dd>
        </>
      )}
      <dt className="total">{m.total}</dt>
      <dd className="total">{money(totals.total)}</dd>
      <dt className="muted">{fill(m.ofWhichTax, { tax: taxName, rate: store.country.tax.rateBps / 100 })}</dt>
      <dd className="muted">{money(totals.taxIncluded)}</dd>
    </dl>
  );
}
