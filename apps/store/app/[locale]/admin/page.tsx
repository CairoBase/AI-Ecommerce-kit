import Link from "next/link";
import { listOrders } from "@kit/db";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";

export default async function OrdersPage({ params }: PageProps<"/[locale]/admin">) {
  const { locale, m, money, date } = await pageI18n(params);
  await requireAdmin(locale);
  const orders = await listOrders(db());
  return (
    <>
      <h1>{m.admin.orders}</h1>
      {orders.length === 0 ? (
        <p>{m.admin.noOrders}</p>
      ) : (
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>{fill(m.orderNumber, { n: "" })}</th>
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
                  <td><Link href={`/${locale}/admin/orders/${o.id}`}>{o.number}</Link></td>
                  <td>{date(o.createdAt)}</td>
                  <td>{o.customerName}</td>
                  <td className="price">{money(o.total)}</td>
                  <td>{m.status[o.status]}</td>
                  <td>{m[o.paymentStatus]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
