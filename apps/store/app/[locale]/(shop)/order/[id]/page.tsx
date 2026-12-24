import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getOrder } from "@kit/db";
import { OrderDetails } from "@/components/order-details";
import { OrderProgress } from "@/components/order-progress";
import { db } from "@/lib/db";
import { fill, pageI18n } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/order/[id]">): Promise<Metadata> {
  return { title: (await pageI18n(params)).m.orderSummary, robots: { index: false } };
}

export default async function OrderPage({ params }: PageProps<"/[locale]/order/[id]">) {
  const { locale, m } = await pageI18n(params);
  const id = z.uuid().safeParse((await params).id);
  const order = id.success ? await getOrder(db(), id.data) : null;
  if (!order) notFound();
  return (
    <>
      {order.status === "pending" ? (
        <>
          <h1>{m.orderPlaced}</h1>
          <p><b>{fill(m.orderNumber, { n: order.number })}</b></p>
          <p>{fill(m.orderThanks, { name: order.customerName, phone: `\u2066${order.phone}\u2069` })}</p>
        </>
      ) : (
        <h1>{fill(m.orderNumber, { n: order.number })}</h1>
      )}
      <OrderProgress order={order} locale={locale} />
      <OrderDetails order={order} locale={locale} />
      <p className="muted">{m.notInvoice}</p>
    </>
  );
}
