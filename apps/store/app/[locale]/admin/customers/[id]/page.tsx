import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getCustomer, listOrders } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { pageNumber, Pagination } from "@/components/pagination";
import { noteCustomer } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";

const PAGE_SIZE = 25;

export default async function CustomerPage({ params, searchParams }: PageProps<"/[locale]/admin/customers/[id]">) {
  const { locale, m, money, date } = await pageI18n(params);
  await requireAdmin(locale);
  const id = z.uuid().safeParse((await params).id);
  const customer = id.success ? await getCustomer(db(), id.data) : null;
  if (!customer) notFound();
  const page = pageNumber((await searchParams).page);
  const { orders, total } = await listOrders(db(), { customerId: customer.id, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE });
  return (
    <>
      <h1>{customer.name}</h1>
      <p className="contact">
        <bdi dir="ltr">{customer.phone}</bdi>
        <a href={`tel:${customer.phone}`}>{m.admin.call}</a>
        <a href={`https://wa.me/${customer.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a>
        <span className="muted">{fill(m.admin.since, { date: date(customer.createdAt) })}</span>
      </p>
      <dl className="kpis">
        <div><dt>{m.admin.spent}</dt><dd><b>{money(customer.spent)}</b></dd></div>
        <div><dt>{m.admin.orders}</dt><dd><b>{customer.orders}</b></dd></div>
        <div><dt>{m.admin.lostOrders}</dt><dd><b>{customer.lost}</b></dd></div>
      </dl>
      <section className="box">
        <ActionForm action={noteCustomer.bind(null, locale, customer.id)} submit={m.admin.save} success={m.admin.saved} buttonClass="button quiet small">
          <label>
            {m.admin.staffNote}
            <textarea name="note" dir="auto" maxLength={2000} defaultValue={customer.staffNote ?? ""} />
            <small>{m.admin.staffNoteHint}</small>
          </label>
        </ActionForm>
      </section>
      <h2>{m.admin.orders}</h2>
      <div className="table">
        <table>
          <thead><tr><th>{m.orderNumberLabel}</th><th>{m.admin.date}</th><th>{m.total}</th><th>{m.admin.status}</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/${locale}/admin/orders/${o.id}`}><b>{o.number}</b></Link></td>
                <td>{date(o.createdAt)}</td>
                <td className="price">{money(o.total)}</td>
                <td><span className={`status ${o.status}`}>{m.status[o.status]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination locale={locale} path={`/${locale}/admin/customers/${customer.id}`} query={{}} page={page} pageSize={PAGE_SIZE} total={total} />
    </>
  );
}
