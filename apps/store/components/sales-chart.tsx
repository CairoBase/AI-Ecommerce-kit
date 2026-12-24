import { i18n } from "@/lib/i18n";

/** Sales as bars, each covering "size" days. Point at a bar, or move to it with Tab, to read it. */
export function SalesChart({ daily, size, locale }: { daily: { day: string; sales: number; orders: number }[]; size: number; locale: string }) {
  const { m, money, day } = i18n(locale);
  const bars = Array.from({ length: daily.length / size }, (_, i) => {
    const days = daily.slice(i * size, (i + 1) * size);
    const [first, last] = [day(days[0]!.day), day(days.at(-1)!.day)];
    return {
      label: size === 1 ? first : `${first} – ${last}`,
      sales: days.reduce((sum, d) => sum + d.sales, 0),
      orders: days.reduce((sum, d) => sum + d.orders, 0),
    };
  });
  const highest = Math.max(...bars.map((b) => b.sales));
  if (highest === 0) return <p className="empty">{m.admin.noSales}</p>;
  return (
    <>
      <div className="chart" role="group" aria-label={m.admin.salesOverTime}>
        <p className="chart-max">{money(highest)}</p>
        {bars.map((bar, i) => (
          <div key={i} tabIndex={0} role="img" className={i >= bars.length / 2 ? "late" : undefined} aria-label={`${bar.label}: ${money(bar.sales)}, ${m.admin.orders}: ${bar.orders}`}>
            <i style={{ height: `${(bar.sales / highest) * 100}%` }} />
            <span><b>{money(bar.sales)}</b><br />{bar.label}<br />{m.admin.orders}: {bar.orders}</span>
          </div>
        ))}
      </div>
      <div className="chart-days" aria-hidden="true"><span>{day(daily[0]!.day)}</span><span>{day(daily.at(-1)!.day)}</span></div>
      <details>
        <summary>{m.admin.showTable}</summary>
        <div className="table">
          <table>
            <thead><tr><th>{m.admin.date}</th><th>{m.admin.sales}</th><th>{m.admin.orders}</th></tr></thead>
            <tbody>{bars.map((b, i) => <tr key={i}><td>{b.label}</td><td className="price">{money(b.sales)}</td><td>{b.orders}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </>
  );
}
