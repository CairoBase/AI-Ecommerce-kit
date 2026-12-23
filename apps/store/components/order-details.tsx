import type { getOrder } from "@kit/db";
import { i18n } from "@/lib/i18n";
import store from "@/store.config";
import { TotalsList } from "./totals";

export function OrderDetails({ order, locale }: { order: NonNullable<Awaited<ReturnType<typeof getOrder>>>; locale: string }) {
  const { m, t, money } = i18n(locale);
  const region = store.country.regions.find((r) => r.code === order.regionCode);
  const payment = store.payments.find((p) => p.id === order.paymentProvider);
  return (
    <div className="checkout">
      <div>
        <ul className="lines">
          {order.items.map((item) => (
            <li key={item.id}>
              <div>
                {t(item.name)}
                <small>{t(item.label)} · <bdi>{item.sku}</bdi></small>
              </div>
              <span><bdi>× {item.quantity}</bdi></span>
              <b className="price">{money(item.unitPrice * item.quantity)}</b>
            </li>
          ))}
        </ul>
        <h2>{m.deliveryAddress}</h2>
        <dl className="specs">
          <div><dt>{m.fullName}</dt><dd>{order.customerName}</dd></div>
          <div><dt>{t(store.country.phone.label)}</dt><dd><bdi dir="ltr">{order.phone}</bdi></dd></div>
          <div><dt>{t(store.country.regionLabel)}</dt><dd>{region ? t(region.name) : order.regionCode}</dd></div>
          {store.country.addressFields.map(
            (f) =>
              order.address[f.key] && (
                <div key={f.key}><dt>{t(f.label)}</dt><dd><bdi>{order.address[f.key]}</bdi></dd></div>
              ),
          )}
          {order.note && <div><dt>{m.noteForCourier}</dt><dd>{order.note}</dd></div>}
          {order.trackingNumber && <div><dt>{m.trackingNumber}</dt><dd><bdi dir="ltr">{order.trackingNumber}</bdi></dd></div>}
        </dl>
      </div>
      <aside className="summary">
        <h2>{m.orderSummary}</h2>
        <TotalsList totals={order} locale={locale} />
        <p>
          {payment ? t(payment.name) : order.paymentProvider} · {m[order.paymentStatus]}
        </p>
      </aside>
    </div>
  );
}
