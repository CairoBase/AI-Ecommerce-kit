import Link from "next/link";
import { listCategories } from "@kit/db";
import { db } from "@/lib/db";
import { i18n } from "@/lib/i18n";

/** "current" is a category's link name, or "all". */
export async function CategoryTabs({ locale, current }: { locale: string; current?: string }) {
  const { m, t } = i18n(locale);
  return (
    <nav className="tabs" aria-label={m.categories}>
      <Link href={`/${locale}/search`} aria-current={current === "all" ? "page" : undefined}>{m.allProducts}</Link>
      {(await listCategories(db())).map((c) => (
        <Link key={c.id} href={`/${locale}/c/${c.slug}`} aria-current={current === c.slug ? "page" : undefined}>
          {t(c.name)}
        </Link>
      ))}
    </nav>
  );
}
