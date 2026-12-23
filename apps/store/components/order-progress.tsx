import type { OrderStatus } from "@kit/core";
import type { getOrder } from "@kit/db";
import { i18n } from "@/lib/i18n";

const normal: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered"];

export function OrderProgress({ order, locale }: { order: NonNullable<Awaited<ReturnType<typeof getOrder>>>; locale: string }) {
  const { m, date } = i18n(locale);
  const reached = order.events.map((e) => e.status);
  const stopped = order.status === "cancelled" || order.status === "returned";
  // A stopped order shows only what happened; others also show what comes next.
  const steps = stopped ? [...normal.filter((s) => reached.includes(s)), order.status] : normal;
  const current = steps.indexOf(order.status);
  return (
    <ol className="progress" aria-label={m.orderProgress}>
      {steps.map((status, index) => {
        const event = order.events.find((e) => e.status === status);
        return (
          <li
            key={status}
            className={index > current ? undefined : status === "cancelled" || status === "returned" ? "done stopped" : "done"}
            aria-current={index === current ? "step" : undefined}
          >
            <b>{m.status[status]}</b>
            {event && <small>{date(event.createdAt)}</small>}
          </li>
        );
      })}
    </ol>
  );
}
