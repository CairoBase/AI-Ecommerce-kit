import Link from "next/link";
import { intlLocale } from "@kit/core";
import { getSetting } from "@kit/db";
import { ActionForm } from "@/components/action-form";
import { widgetNames, widgetViews } from "@/components/dashboard";
import { DashboardEditor } from "@/components/dashboard-editor";
import { arrangeDashboard } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { DASHBOARD, periods, widgets, type Widget } from "@/lib/dashboard";
import { db } from "@/lib/db";
import { pageI18n } from "@/lib/i18n";
import store from "@/store.config";

export default async function DashboardPage({ params, searchParams }: PageProps<"/[locale]/admin">) {
  const { locale, m } = await pageI18n(params);
  await requireAdmin(locale);
  const { days: asked } = await searchParams;
  const days = periods.find((p) => String(p) === asked) ?? 30;
  const saved = await getSetting<Widget[]>(db(), DASHBOARD);
  const shown = saved ? widgets.filter((w) => saved.value.includes(w)).sort((a, b) => saved.value.indexOf(a) - saved.value.indexOf(b)) : [...widgets];
  // Chooses the right plural: "7 أيام" but "30 يومًا".
  const dayCount = new Intl.NumberFormat(intlLocale(locale, store.country.code), { style: "unit", unit: "day", unitDisplay: "long" });
  const names = widgetNames(locale);
  return (
    <>
      <div className="head">
        <h1>{m.admin.dashboard}</h1>
        <nav className="segments" aria-label={m.admin.period}>
          {periods.map((p) => (
            <Link key={p} href={`/${locale}/admin?days=${p}`} aria-current={p === days ? "page" : undefined}>{dayCount.format(p)}</Link>
          ))}
        </nav>
      </div>
      <div className="dashboard">
        {shown.map((widget) => {
          const View = widgetViews[widget];
          return <View key={widget} locale={locale} days={days} />;
        })}
      </div>
      <details className="box" style={{ marginBlockStart: "1rem" }}>
        <summary>{m.admin.customize}</summary>
        <p>{m.admin.customizeHint}</p>
        <ActionForm action={arrangeDashboard.bind(null, locale)} submit={m.admin.save} success={m.admin.saved}>
          <DashboardEditor
            up={m.admin.moveUp}
            down={m.admin.moveDown}
            items={[...shown, ...widgets.filter((w) => !shown.includes(w))].map((id) => ({ id, label: names[id], shown: shown.includes(id) }))}
          />
        </ActionForm>
      </details>
    </>
  );
}
