import type { Metadata } from "next";
import Link from "next/link";
import { LanguageLink } from "@/components/language-link";
import { logout } from "@/lib/admin-actions";
import { isAdmin } from "@/lib/auth";
import { i18n } from "@/lib/i18n";
import store from "@/store.config";

export async function generateMetadata({ params }: LayoutProps<"/[locale]/admin">): Promise<Metadata> {
  return { title: i18n((await params).locale).m.admin.title, robots: { index: false } };
}

export default async function AdminLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const { locale, m } = i18n((await params).locale);
  return (
    <>
      <header className="wrap site-header">
        <Link href={`/${locale}/admin`} className="logo">{m.admin.title}</Link>
        <nav>
          {(await isAdmin()) && (
            <>
              <Link href={`/${locale}/admin`}>{m.admin.orders}</Link>
              <Link href={`/${locale}/admin/products`}>{m.admin.products}</Link>
              <form action={logout.bind(null, locale)} style={{ flex: "none" }}>
                <button className="link">{m.admin.signOut}</button>
              </form>
            </>
          )}
          <Link href={`/${locale}`}>{m.admin.viewStore}</Link>
          {store.locales.filter((l) => l !== locale).map((l) => (
            <LanguageLink key={l} locale={l} label={new Intl.DisplayNames([l], { type: "language" }).of(l) ?? l} />
          ))}
        </nav>
      </header>
      <main className="wrap">{children}</main>
    </>
  );
}
