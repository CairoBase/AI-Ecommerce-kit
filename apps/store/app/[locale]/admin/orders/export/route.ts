import { orderStatuses, toLocalTime, toMajor } from "@kit/core";
import { listOrders } from "@kit/db";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { i18n } from "@/lib/i18n";
import store from "@/store.config";

const BATCH = 500;

/** Quotes a value, and stops spreadsheets from running customer text such as "=1+1" as a formula. */
function cell(value: string | number) {
  const text = String(value);
  const safe = /^[=+\-@\t\r]/.test(text) && !/^\+?\d+$/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

/** The orders matching the filters on the orders page, for a spreadsheet. */
export async function GET(request: Request, { params }: RouteContext<"/[locale]/admin/orders/export">) {
  const { locale, m, t } = i18n((await params).locale);
  await requireAdmin(locale);
  const query = new URL(request.url).searchParams;
  const status = orderStatuses.find((s) => s === query.get("status"));
  const search = query.get("q")?.trim().slice(0, 80);
  const { currency, timeZone, regions, regionLabel, phone } = store.country;
  const rows: (string | number)[][] = [
    [m.orderNumberLabel, m.admin.date, m.admin.status, m.admin.customer, t(phone.label), t(regionLabel), m.subtotal, m.shipping, m.paymentFee, `${m.total} (${currency.code})`, m.payment, m.trackingNumber],
  ];
  for (let offset = 0; ; offset += BATCH) {
    const { orders } = await listOrders(db(), { status, search, limit: BATCH, offset });
    for (const o of orders) {
      const region = regions.find((r) => r.code === o.regionCode);
      rows.push([
        o.number, toLocalTime(o.createdAt, timeZone).replace("T", " "), m.status[o.status], o.customerName, o.phone, region ? t(region.name) : o.regionCode,
        ...[o.subtotal, o.shipping, o.paymentFee, o.total].map((amount) => toMajor(amount, currency)), m[o.paymentStatus], o.trackingNumber ?? "",
      ]);
    }
    if (orders.length < BATCH) break;
  }
  // The first character tells Excel that the file is UTF-8, so Arabic shows correctly.
  return new Response(`\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="orders-${toLocalTime(new Date(), timeZone).slice(0, 10)}.csv"` },
  });
}
