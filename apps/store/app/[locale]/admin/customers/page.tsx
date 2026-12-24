import Form from "next/form";
import Link from "next/link";
import { customerSorts, listCustomers } from "@kit/db";
import { pageNumber, Pagination, withQuery } from "@/components/pagination";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { pageI18n } from "@/lib/i18n";

const PAGE_SIZE = 25;

export default async function CustomersPage({ params, searchParams }: PageProps<"/[locale]/admin/customers">) {
  const { locale, m, money, date } = await pageI18n(params);
  await requireAdmin(locale);
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 80) || undefined : undefined;
  const sort = customerSorts.find((s) => s === query.sort) ?? "recent";
  const page = pageNumber(query.page);
  const { customers, total } = await listCustomers(db(), { search: q, sort, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE });
  const path = `/${locale}/admin/customers`;
  const kept = { q, sort: sort === "recent" ? undefined : sort };
  return (
    <>
      <h1>{m.admin.customers}</h1>
      <Form action={path} role="search" className="search">
        {kept.sort && <input type="hidden" name="sort" value={kept.sort} />}
        <input key={q} type="search" name="q" defaultValue={q} aria-label={m.search} placeholder={m.admin.searchCustomers} maxLength={80} />
        <button className="button quiet">{m.search}</button>
      </Form>
      <nav className="tabs" aria-label={m.sortBy}>
        {customerSorts.map((s) => (
          <Link key={s} href={withQuery(path, { q, sort: s === "recent" ? undefined : s })} aria-current={s === sort ? "page" : undefined}>{m.admin.customerSort[s]}</Link>
        ))}
      </nav>
      {customers.length === 0 ? (
        <p className="empty">{q || page > 1 ? m.admin.noMatches : m.admin.noCustomers}</p>
      ) : (
        <div className="table">
          <table>
            <thead><tr><th>{m.admin.customer}</th><th>{m.admin.orders}</th><th>{m.admin.spent}</th><th>{m.admin.lostOrders}</th><th>{m.admin.lastOrder}</th></tr></thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td><Link href={`${path}/${c.id}`}>{c.name}</Link><small><bdi dir="ltr">{c.phone}</bdi></small></td>
                  <td>{c.orders}</td>
                  <td className="price">{money(c.spent)}</td>
                  <td className={c.lost > 0 ? "error" : undefined}>{c.lost}</td>
                  <td>{c.lastOrderAt && date(c.lastOrderAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination locale={locale} path={path} query={kept} page={page} pageSize={PAGE_SIZE} total={total} />
    </>
  );
}
