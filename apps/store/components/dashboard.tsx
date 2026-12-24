import { cache, type ReactNode } from "react";
import Link from "next/link";
import { LOW_STOCK } from "@kit/core";
import {
  countLowStock, countVisible, funnelReport, getHome, getSetting, listOrders, listProducts, orderSummary, salesByRegion, salesReport, topProducts,
  topSearches,
} from "@kit/db";
import { addLink, noteDashboard, removeLink } from "@/lib/admin-actions";
import { barDays, LINKS, NOTE, TASKS, type Days, type SavedLink, type Task, type Widget } from "@/lib/dashboard";
import { db } from "@/lib/db";
import { fill, i18n } from "@/lib/i18n";
import store from "@/store.config";
import { ActionForm } from "./action-form";
import { SalesChart } from "./sales-chart";
import { TaskList } from "./task-list";

interface Props {
  locale: string;
  days: Days;
  /** Named on the widget when it has a period of its own. */
  period?: string;
}

const { timeZone } = store.country;
const report = cache((days: number) => salesReport(db(), { days, timeZone }));

export function widgetNames(locale: string): Record<Widget, string> {
  const { m } = i18n(locale);
  return {
    checklist: m.admin.checklist,
    stats: m.admin.keyFigures,
    sales: m.admin.salesOverTime,
    todo: m.admin.needsAction,
    recent: m.admin.recentOrders,
    top: m.admin.topProducts,
    stock: m.admin.runningOut,
    regions: m.admin.byRegion,
    note: m.admin.note,
    funnel: m.admin.funnel,
    searches: m.admin.searches,
    tasks: m.admin.tasks,
    links: m.admin.links,
  };
}

async function Stats({ locale, days, period }: Props) {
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
    <>
    {period && <h2 style={{ marginBlockStart: 0 }}>{m.admin.keyFigures} <small>{period}</small></h2>}
    <dl className="kpis" style={{ margin: 0 }}>
      {figures.map(([label, key, show]) => (
        <div key={key}>
          <dt>{label}</dt>
          <dd><b><bdi>{show(current[key])}</bdi></b><small>{fill(m.admin.before, { value: show(previous[key]) })}</small></dd>
        </div>
      ))}
    </dl>
    </>
  );
}

function Box({ title, period, children }: { title: string; period?: string; children: ReactNode }) {
  return <section className="box"><h2>{title} {period && <small>{period}</small>}</h2>{children}</section>;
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
    <Box title={m.admin.checklist}>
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

async function Top({ locale, days, period }: Props) {
  const { m, t, money } = i18n(locale);
  const products = await topProducts(db(), { days, timeZone });
  return (
    <Box title={m.admin.topProducts} period={period}>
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

async function Regions({ locale, days, period }: Props) {
  const { m, t } = i18n(locale);
  const regions = await salesByRegion(db(), { days, timeZone });
  return (
    <Box title={m.admin.byRegion} period={period}>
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

async function Sales({ locale, days, period }: Props) {
  const { m } = i18n(locale);
  return (
    <Box title={m.admin.salesOverTime} period={period}>
      <small>{m.admin.salesHint}</small>
      <SalesChart daily={(await report(days)).daily} size={barDays[days]} locale={locale} />
    </Box>
  );
}

async function Funnel({ locale, days, period }: Props) {
  const { m } = i18n(locale);
  const totals = await funnelReport(db(), { days, timeZone });
  return (
    <Box title={m.admin.funnel} period={period}>
      {totals.cart === 0 ? <p className="muted">{m.admin.noCarts}</p> : (
        <ul className="rows">
          {(["cart", "checkout", "order"] as const).map((step) => {
            // A cart started before the period can finish inside it.
            const percent = Math.min(100, Math.round((totals[step] / totals.cart) * 100));
            return (
              <li key={step}>
                <span className="meter">
                  {m.admin.steps[step]}
                  <progress value={percent} max={100} aria-label={m.admin.steps[step]} />
                  {step !== "cart" && <small>{fill(m.admin.ofCarts, { n: percent })}</small>}
                </span>
                <b className="number">{totals[step]}</b>
              </li>
            );
          })}
        </ul>
      )}
      <small>{m.admin.visitsHint}</small>
    </Box>
  );
}

async function Searches({ locale, days, period }: Props) {
  const { m } = i18n(locale);
  const range = { days, timeZone };
  const [popular, empty] = await Promise.all([topSearches(db(), range), topSearches(db(), range, { empty: true })]);
  const list = (terms: typeof popular) => (
    <ul className="rows">
      {terms.map((s) => (
        <li key={s.term}>
          <Link href={`/${locale}/search?q=${encodeURIComponent(s.label)}`} prefetch={false}><bdi>{s.label}</bdi></Link>
          <b className="number" title={fill(m.admin.timesFound, { n: s.searches, found: s.results })}>{s.searches}</b>
        </li>
      ))}
    </ul>
  );
  return (
    <Box title={m.admin.searches} period={period}>
      {popular.length === 0 ? <p className="muted">{m.admin.noSearches}</p> : (
        <div className="pair">
          <div><h3>{m.admin.foundNothing}</h3>{empty.length === 0 ? <p className="muted">{m.admin.allFound}</p> : list(empty)}</div>
          <div><h3>{m.admin.mostSearched}</h3>{list(popular)}</div>
        </div>
      )}
      <small>{m.admin.visitsHint}</small>
    </Box>
  );
}

async function Tasks({ locale }: Props) {
  const { m } = i18n(locale);
  const { addTask, newTask, removeItem, clearDone, noTasks, layoutFailed } = m.admin;
  return (
    <Box title={m.admin.tasks}>
      <TaskList locale={locale} tasks={(await getSetting<Task[]>(db(), TASKS))?.value ?? []} texts={{ addTask, newTask, removeItem, clearDone, noTasks, layoutFailed }} />
    </Box>
  );
}

async function Links({ locale }: Props) {
  const { m } = i18n(locale);
  const links = (await getSetting<SavedLink[]>(db(), LINKS))?.value ?? [];
  const path = `/${locale}/admin`;
  return (
    <Box title={m.admin.links}>
      <div className="launch">
        <Link href={`${path}/products/new`}>{m.admin.newProduct}</Link>
        <Link href={`${path}/orders?status=pending`}>{m.admin.toConfirm}</Link>
        <Link href={`${path}/home`}>{m.admin.homePage}</Link>
        <Link href={`${path}/categories`}>{m.admin.newCategory}</Link>
      </div>
      <ul className="rows">
        {links.map((link) => (
          <li key={link.id}>
            <a href={link.href} target="_blank" rel="noreferrer"><bdi>{link.label}</bdi></a>
            <form action={removeLink.bind(null, locale, link.id)}>
              <button className="remove" aria-label={fill(m.admin.removeItem, { name: link.label })}>×</button>
            </form>
          </li>
        ))}
      </ul>
      <details>
        <summary>{m.admin.addLink}</summary>
        {/* The key empties the form after a link is added. */}
        <ActionForm key={links.length} action={addLink.bind(null, locale)} submit={m.admin.addLink} buttonClass="button quiet small" className="stack">
          <label>{m.admin.linkName}<input name="label" required maxLength={60} dir="auto" /></label>
          <label>{m.admin.linkAddress}<input name="href" required maxLength={500} dir="ltr" /><small>{m.admin.linkAddressHint}</small></label>
        </ActionForm>
      </details>
    </Box>
  );
}

export const widgetViews: Record<Widget, (props: Props) => Promise<ReactNode>> = {
  checklist: Checklist, stats: Stats, sales: Sales, todo: Todo, recent: Recent, top: Top, stock: Stock, regions: Regions, note: Note,
  funnel: Funnel, searches: Searches, tasks: Tasks, links: Links,
};
