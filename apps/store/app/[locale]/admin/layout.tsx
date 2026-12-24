import "./admin.css";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { themes } from "@kit/presets/themes";
import { CommandSearch } from "@/components/command-search";
import { Icon } from "@/components/icon";
import { LanguageLink } from "@/components/language-link";
import { NavLink } from "@/components/nav-link";
import { logout, setAdminTheme } from "@/lib/admin-actions";
import { isAdmin } from "@/lib/auth";
import { i18n } from "@/lib/i18n";
import { themeCss } from "@/lib/theme";
import store from "@/store.config";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: LayoutProps<"/[locale]/admin">): Promise<Metadata> {
  return { title: i18n((await params).locale).m.admin.title, robots: { index: false } };
}

export default async function AdminLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const { locale, m, t } = i18n((await params).locale);
  const choice = (await cookies()).get("admin-theme")?.value;
  const dark = choice ? choice === "dark" : Boolean(store.theme.dark);
  // Uses the store's own colours when they suit, so the admin area matches it.
  const theme = Boolean(store.theme.dark) === dark ? store.theme : dark ? themes.night : themes.emerald;
  const style = <style dangerouslySetInnerHTML={{ __html: themeCss(theme, ".admin") }} />;
  const languages = store.locales.filter((l) => l !== locale).map((l) => (
    <LanguageLink key={l} locale={l} label={new Intl.DisplayNames([l], { type: "language" }).of(l) ?? l} />
  ));
  if (!(await isAdmin()))
    return (
      <div className="admin signed-out">
        {style}
        <main>{children}</main>
        <footer><Link href={`/${locale}`}>{m.admin.viewStore}</Link>{languages}</footer>
      </div>
    );

  const path = `/${locale}/admin`;
  const pages = [
    { icon: "dashboard", href: path, title: m.admin.dashboard },
    { icon: "orders", href: `${path}/orders`, title: m.admin.orders },
    { icon: "customers", href: `${path}/customers`, title: m.admin.customers },
    { icon: "products", href: `${path}/products`, title: m.admin.products },
    { icon: "categories", href: `${path}/categories`, title: m.categories },
    { icon: "home", href: `${path}/home`, title: m.admin.homePage },
  ] as const;
  return (
    <div className="admin">
      {style}
      <aside className="sidebar">
        <Link href={path} className="logo">{t(store.name)}</Link>
        <CommandSearch
          locale={locale}
          label={m.admin.quickSearch}
          hint={m.admin.quickSearchHint}
          nothing={m.admin.noMatches}
          pages={[...pages.map(({ href, title }) => ({ href, title })), { href: `${path}/products/new`, title: m.admin.newProduct }]}
          kinds={{ orders: m.admin.orders, customers: m.admin.customers, products: m.admin.products }}
        >
          <Icon name="search" />
        </CommandSearch>
        <nav aria-label={m.admin.menu}>
          {pages.map((p) => (
            <NavLink key={p.href} href={p.href} also={p.href === path ? undefined : `${p.href}/`}>
              <Icon name={p.icon} />
              {p.title}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-end">
          <Link href={`/${locale}`}>{m.admin.viewStore}</Link>
          {languages}
          <form action={setAdminTheme.bind(null, locale)}>
            <button className="link" name="theme" value={dark ? "light" : "dark"}>{dark ? m.admin.lightMode : m.admin.darkMode}</button>
          </form>
          <form action={logout.bind(null, locale)}>
            <button className="link">{m.admin.signOut}</button>
          </form>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
