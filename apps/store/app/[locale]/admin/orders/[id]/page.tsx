import { notFound } from "next/navigation";
import { z } from "zod";
import { nextStatuses, restocks } from "@kit/core";
import { getOrder } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { OrderDetails } from "@/components/order-details";
import { OrderProgress } from "@/components/order-progress";
import { PrintButton } from "@/components/print-button";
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
      <div className="head">
        <h1>{fill(m.orderNumber, { n: order.number })}</h1>
        <PrintButton label={m.admin.print} />
      </div>
      <p className="contact">
        <span>{date(order.createdAt)}</span>
        <a href={`tel:${order.phone}`}>{m.admin.call}</a>
        <a href={`https://wa.me/${order.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a>
      </p>
      <OrderProgress order={order} locale={locale} />
      <div className="actions">
        {nextStatuses(order.status).map((status) => (
          <ActionForm
            key={status}
            action={moveOrder.bind(null, locale, order.id)}
            submit={m.admin.moveTo[status]}
            buttonClass={restocks(status) ? "button quiet" : "button"}
            confirm={restocks(status) || status === "delivered" ? m.admin.confirmFinal : undefined}
          >
            <input type="hidden" name="to" value={status} />
            {status === "shipped" && (
              <label>
                {m.trackingNumber} ({m.optional})
                <input name="trackingNumber" dir="ltr" maxLength={100} />
              </label>
            )}
          </ActionForm>
        ))}
      </div>
      <OrderDetails order={order} locale={locale} />
    </>
  );
}
