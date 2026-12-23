import Form from "next/form";
import Link from "next/link";
import { orderStatuses } from "@kit/core";
import { countLowStock, listOrders, orderSummary } from "@kit/db";
import { pageNumber, Pagination, withQuery } from "@/components/pagination";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { pageI18n } from "@/lib/i18n";

const PAGE_SIZE = 25;

export default async function OrdersPage({ params, searchParams }: PageProps<"/[locale]/admin">) {
  const { locale, m, money, date } = await pageI18n(params);
  await requireAdmin(locale);
  const query = await searchParams;
  const status = orderStatuses.find((s) => s === query.status);
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 80) || undefined : undefined;
  const page = pageNumber(query.page);
  const [{ orders, total }, summary, lowStock] = await Promise.all([
    listOrders(db(), { status, search: q, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    orderSummary(db()),
    countLowStock(db()),
  ]);
  const path = `/${locale}/admin`;
  return (
    <>
      <h1>{m.admin.orders}</h1>
      <div className="stats">
        <Link href={withQuery(path, { status: "pending" })}><b>{summary.byStatus.pending ?? 0}</b>{m.admin.toConfirm}</Link>
        <Link href={withQuery(path, { status: "confirmed" })}><b>{summary.byStatus.confirmed ?? 0}</b>{m.admin.toShip}</Link>
        <Link href={`${path}/products?low=1`}><b>{lowStock}</b>{m.admin.lowStock}</Link>
        <div><b>{money(summary.deliveredLast30Days)}</b>{m.admin.delivered30}</div>
      </div>
      <Form action={path} role="search" className="search">
        {status && <input type="hidden" name="status" value={status} />}
        <input key={q} type="search" name="q" defaultValue={q} aria-label={m.search} placeholder={m.admin.searchOrders} maxLength={80} />
        <button className="button quiet">{m.search}</button>
      </Form>
      <nav className="tabs" aria-label={m.admin.status}>
        <Link href={withQuery(path, { q })} aria-current={status ? undefined : "page"}>{m.admin.all}</Link>
        {orderStatuses.map((s) => (
          <Link key={s} href={withQuery(path, { status: s, q })} aria-current={s === status ? "page" : undefined}>
            {m.status[s]} <span className="muted">{summary.byStatus[s] ?? 0}</span>
          </Link>
        ))}
      </nav>
      {orders.length === 0 ? (
        <p className="empty">{status || q || page > 1 ? m.admin.noMatches : m.admin.noOrders}</p>
      ) : (
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>{m.orderNumberLabel}</th>
                <th>{m.admin.date}</th>
                <th>{m.admin.customer}</th>
                <th>{m.total}</th>
                <th>{m.admin.status}</th>
                <th>{m.payment}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`${path}/orders/${o.id}`}><b>{o.number}</b></Link></td>
                  <td>{date(o.createdAt)}</td>
                  <td>{o.customerName}<small><bdi dir="ltr">{o.phone}</bdi></small></td>
                  <td className="price">{money(o.total)}</td>
                  <td><span className={`status ${o.status}`}>{m.status[o.status]}</span></td>
                  <td>{m[o.paymentStatus]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination locale={locale} path={path} query={{ status, q }} page={page} pageSize={PAGE_SIZE} total={total} />
    </>
  );
}
