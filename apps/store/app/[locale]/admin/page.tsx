import Link from "next/link";
import { intlLocale } from "@kit/core";
import { getSetting } from "@kit/db";
import { widgetNames, widgetViews } from "@/components/dashboard";
import { DashboardGrid } from "@/components/dashboard-grid";
import { requireAdmin } from "@/lib/auth";
import { DASHBOARD, periods, readLayout, type Days } from "@/lib/dashboard";
import { db } from "@/lib/db";
import { pageI18n } from "@/lib/i18n";
import store from "@/store.config";

export default async function DashboardPage({ params, searchParams }: PageProps<"/[locale]/admin">) {
  const { locale, m } = await pageI18n(params);
  await requireAdmin(locale);
  const { days: asked } = await searchParams;
  const pageDays = periods.find((p) => String(p) === asked) ?? 30;
  const layout = readLayout((await getSetting(db(), DASHBOARD))?.value);
  // Chooses the right plural: "7 أيام" but "30 يومًا".
  const dayCount = new Intl.NumberFormat(intlLocale(locale, store.country.code), { style: "unit", unit: "day", unitDisplay: "long" });
  const dayNames = Object.fromEntries(periods.map((p) => [p, dayCount.format(p)])) as Record<Days, string>;
  const views = Object.fromEntries(
    layout.map(({ id, type, days }) => {
      const View = widgetViews[type];
      return [id, <View key={id} locale={locale} days={days ?? pageDays} period={days && dayNames[days]} />];
    }),
  );
  const {
    customize, done, addWidget, standardLayout, standardConfirm, noWidgets, emptyDashboard, drag, size, removeWidget, duplicateWidget, pagePeriod,
    period, layoutFailed, moveUp, moveDown, all, quickSearch, sizes, groups, hints,
  } = m.admin;
  return (
    <DashboardGrid
      locale={locale}
      layout={layout}
      views={views}
      names={widgetNames(locale)}
      dayNames={dayNames}
      texts={{
        customize, done, addWidget, standardLayout, standardConfirm, noWidgets, emptyDashboard, drag, size, removeWidget, duplicateWidget, pagePeriod,
        period, layoutFailed, moveUp, moveDown, all, quickSearch, sizes, groups, hints,
      }}
      title={
        <div className="bar">
          <h1 style={{ margin: 0 }}>{m.admin.dashboard}</h1>
          <nav className="segments" aria-label={m.admin.period}>
            {periods.map((p) => (
              <Link key={p} href={`/${locale}/admin?days=${p}`} aria-current={p === pageDays ? "page" : undefined}>{dayNames[p]}</Link>
            ))}
          </nav>
        </div>
      }
    />
  );
}
