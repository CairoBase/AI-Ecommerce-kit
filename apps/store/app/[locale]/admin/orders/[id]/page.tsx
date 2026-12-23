import { notFound } from "next/navigation";
import { z } from "zod";
import { nextStatuses, restocks } from "@kit/core";
import { getOrder } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { OrderDetails } from "@/components/order-details";
import { moveOrder } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";

export default async function AdminOrderPage({ params }: PageProps<"/[locale]/admin/orders/[id]">) {
  const { locale, m, date } = await pageI18n(params);
  await requireAdmin(locale);
  const id = z.uuid().safeParse((await params).id);
  const order = id.success ? await getOrder(db(), id.data) : null;
  if (!order) notFound();
  return (
    <>
      <h1>{fill(m.orderNumber, { n: order.number })}</h1>
      <p>
        <b>{m.status[order.status]}</b> · {date(order.createdAt)}
      </p>
      <div className="actions">
        {nextStatuses(order.status).map((status) => (
          <ActionForm
            key={status}
            action={moveOrder.bind(null, locale, order.id)}
            submit={m.admin.moveTo[status]}
            buttonClass={restocks(status) ? "button quiet" : "button"}
          >
            <input type="hidden" name="to" value={status} />
          </ActionForm>
        ))}
      </div>
      <OrderDetails order={order} locale={locale} />
    </>
  );
}
