import Form from "next/form";
import Link from "next/link";
import { orderStatuses } from "@kit/core";
import { listOrders, orderSummary } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { pageNumber, Pagination, withQuery } from "@/components/pagination";
import { moveOrders } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";

const PAGE_SIZE = 25;

export default async function OrdersPage({ params, searchParams }: PageProps<"/[locale]/admin/orders">) {
  const { locale, m, money, date } = await pageI18n(params);
  await requireAdmin(locale);
  const query = await searchParams;
  const status = orderStatuses.find((s) => s === query.status);
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 80) || undefined : undefined;
  const page = pageNumber(query.page);
  const [{ orders, total }, summary] = await Promise.all([
    listOrders(db(), { status, search: q, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    orderSummary(db()),
  ]);
  const path = `/${locale}/admin/orders`;
  return (
    <>
      <div className="head">
        <h1>{m.admin.orders}</h1>
        <a className="button quiet" href={withQuery(`${path}/export`, { status, q })} download>{m.admin.export}</a>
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
        <ActionForm action={moveOrders.bind(null, locale)}>
          <div className="bar">
            <span className="muted">{m.admin.selected}</span>
            {(["confirmed", "shipped", "delivered"] as const).map((to) => (
              <button key={to} name="to" value={to} className="button quiet small">{m.admin.moveTo[to]}</button>
            ))}
          </div>
          <div className="table">
          <table>
            <thead>
              <tr>
                <th />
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
                  <td><input type="checkbox" name="pick" value={o.id} aria-label={fill(m.admin.selectOrder, { n: o.number })} /></td>
                  <td><Link href={`${path}/${o.id}`}><b>{o.number}</b></Link></td>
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
        </ActionForm>
      )}
      <Pagination locale={locale} path={path} query={{ status, q }} page={page} pageSize={PAGE_SIZE} total={total} />
    </>
  );
}
