import { cache, type ReactNode } from "react";
import Link from "next/link";
import { LOW_STOCK } from "@kit/core";
import { countLowStock, countVisible, getHome, getSetting, listOrders, listProducts, orderSummary, salesByRegion, salesReport, topProducts } from "@kit/db";
import { noteDashboard } from "@/lib/admin-actions";
import { barDays, NOTE, type periods, type Widget } from "@/lib/dashboard";
import { db } from "@/lib/db";
import { fill, i18n } from "@/lib/i18n";
import store from "@/store.config";
import { ActionForm } from "./action-form";
import { SalesChart } from "./sales-chart";

interface Props {
  locale: string;
  days: (typeof periods)[number];
}

const { timeZone } = store.country;
const report = cache((days: number) => salesReport(db(), { days, timeZone }));

export function widgetNames(locale: string): Record<Widget, string> {
  const { m } = i18n(locale);
  return {
    checklist: m.admin.checklist,
    stats: `${m.admin.sales}, ${m.admin.orders}, ${m.admin.newCustomers}`,
    sales: m.admin.salesOverTime,
    todo: m.admin.needsAction,
    recent: m.admin.recentOrders,
    top: m.admin.topProducts,
    stock: m.admin.runningOut,
    regions: m.admin.byRegion,
    note: m.admin.note,
  };
}

async function Stats({ locale, days }: Props) {
  const { m, money } = i18n(locale);
  const { current, previous } = await report(days);
  const figures = [
    [m.admin.sales, "sales", money],
    [m.admin.orders, "orders", String],
    [m.admin.averageOrder, "average", money],
    [m.admin.newCustomers, "newCustomers", String],
    [m.admin.lostOrders, "lostPercent", (n: number) => `${n}%`],
  ] as const;
  return (
    <dl className="kpis wide" style={{ margin: 0 }}>
      {figures.map(([label, key, show]) => (
        <div key={key}>
          <dt>{label}</dt>
          <dd><b><bdi>{show(current[key])}</bdi></b><small>{fill(m.admin.before, { value: show(previous[key]) })}</small></dd>
        </div>
      ))}
    </dl>
  );
}

function Box({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return <section className={wide ? "box wide" : "box"}><h2>{title}</h2>{children}</section>;
}

async function Checklist({ locale }: Props) {
  const { m } = i18n(locale);
  const [demoProducts, home, { byStatus }] = await Promise.all([
    countVisible(db(), store.business.demo.products.map((p) => p.slug)),
    getHome(db()),
    orderSummary(db()),
  ]);
  const done = {
    products: demoProducts === 0,
    address: Boolean(process.env.SITE_URL?.startsWith("https://")),
    home: home !== null,
    order: (byStatus.delivered ?? 0) > 0,
    demo: !store.demo,
  };
  if (Object.values(done).every(Boolean)) return null;
  return (
    <Box title={m.admin.checklist} wide>
      <ul className="rows">
        {(Object.keys(done) as (keyof typeof done)[]).map((key) => (
          <li key={key}>
            <span className={done[key] ? "done-item" : undefined}><bdi>{m.admin.launch[key]}</bdi></span>
            <span role="img" aria-label={done[key] ? "✓" : "–"}>{done[key] ? "✓" : "○"}</span>
          </li>
        ))}
      </ul>
    </Box>
  );
}

async function Todo({ locale }: Props) {
  const { m } = i18n(locale);
  const [{ byStatus }, low] = await Promise.all([orderSummary(db()), countLowStock(db())]);
  const path = `/${locale}/admin`;
  return (
    <Box title={m.admin.needsAction}>
      <ul className="rows">
        <li><Link href={`${path}/orders?status=pending`}>{m.admin.toConfirm}</Link><b className="number">{byStatus.pending ?? 0}</b></li>
        <li><Link href={`${path}/orders?status=confirmed`}>{m.admin.toShip}</Link><b className="number">{byStatus.confirmed ?? 0}</b></li>
        <li><Link href={`${path}/orders?status=shipped`}>{m.status.shipped}</Link><b className="number">{byStatus.shipped ?? 0}</b></li>
        <li><Link href={`${path}/products?show=low`}>{m.admin.lowStock}</Link><b className="number">{low}</b></li>
      </ul>
    </Box>
  );
}

async function Recent({ locale }: Props) {
  const { m, money } = i18n(locale);
  const { orders } = await listOrders(db(), { limit: 5 });
  return (
    <Box title={m.admin.recentOrders}>
      {orders.length === 0 && <p className="muted">{m.admin.noOrders}</p>}
      <ul className="rows">
        {orders.map((o) => (
          <li key={o.id}>
            <Link href={`/${locale}/admin/orders/${o.id}`}>{o.number} · <bdi>{o.customerName}</bdi></Link>
            <span className="number"><span className={`status ${o.status}`}>{m.status[o.status]}</span> {money(o.total)}</span>
          </li>
        ))}
      </ul>
    </Box>
  );
}

async function Top({ locale, days }: Props) {
  const { m, t, money } = i18n(locale);
  const products = await topProducts(db(), { days, timeZone });
  return (
    <Box title={m.admin.topProducts}>
      {products.length === 0 && <p className="muted">{m.admin.noSales}</p>}
      <ul className="rows">
        {products.map((p) => (
          <li key={p.id}>
            <span><Link href={`/${locale}/admin/products/${p.id}`}>{t(p.name)}</Link><small>{fill(m.admin.sold, { n: p.quantity })}</small></span>
            <span className="number">{money(p.sales)}</span>
          </li>
        ))}
      </ul>
    </Box>
  );
}

async function Stock({ locale }: Props) {
  const { m, t } = i18n(locale);
  const { products } = await listProducts(db(), { lowStock: true, limit: 5 });
  const low = products.flatMap((p) => p.variants.filter((v) => v.stock <= LOW_STOCK).map((v) => ({ ...v, name: p.name }))).sort((a, b) => a.stock - b.stock);
  return (
    <Box title={m.admin.runningOut}>
      {low.length === 0 && <p className="muted">{m.admin.nothingLow}</p>}
      <ul className="rows">
        {low.slice(0, 5).map((v) => (
          <li key={v.id}>
            <span><Link href={`/${locale}/admin/products/${v.productId}`}>{t(v.name)}</Link><small>{t(v.label)}</small></span>
            <b className="number">{v.stock}</b>
          </li>
        ))}
      </ul>
    </Box>
  );
}

async function Regions({ locale, days }: Props) {
  const { m, t } = i18n(locale);
  const regions = await salesByRegion(db(), { days, timeZone });
  return (
    <Box title={m.admin.byRegion}>
      {regions.length === 0 && <p className="muted">{m.admin.noSales}</p>}
      <ul className="rows">
        {regions.map((r) => {
          const region = store.country.regions.find((known) => known.code === r.regionCode);
          const name = region ? t(region.name) : r.regionCode;
          return (
            <li key={r.regionCode}>
              <span className="meter">{name}<progress value={r.orders} max={regions[0]!.orders} aria-label={name} /></span>
              <b className="number">{r.orders}</b>
            </li>
          );
        })}
      </ul>
    </Box>
  );
}

async function Note({ locale }: Props) {
  const { m } = i18n(locale);
  const saved = await getSetting<string>(db(), NOTE);
  return (
    <Box title={m.admin.note}>
      <ActionForm action={noteDashboard.bind(null, locale)} submit={m.admin.save} success={m.admin.saved} buttonClass="button quiet small">
        <textarea name="note" dir="auto" maxLength={2000} rows={4} aria-label={m.admin.note} placeholder={m.admin.notePlaceholder} defaultValue={saved?.value} />
      </ActionForm>
    </Box>
  );
}

async function Sales({ locale, days }: Props) {
  const { m } = i18n(locale);
  return (
    <Box title={m.admin.salesOverTime} wide>
      <small>{m.admin.salesHint}</small>
      <SalesChart daily={(await report(days)).daily} size={barDays[days]} locale={locale} />
    </Box>
  );
}

export const widgetViews: Record<Widget, (props: Props) => Promise<ReactNode>> = {
  checklist: Checklist, stats: Stats, sales: Sales, todo: Todo, recent: Recent, top: Top, stock: Stock, regions: Regions, note: Note,
};
