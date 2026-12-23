import Form from "next/form";
import Link from "next/link";
import { LanguageLink } from "@/components/language-link";
import { readCart } from "@/lib/cart";
import { fill, i18n } from "@/lib/i18n";
import store from "@/store.config";

export default async function ShopLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale, m, t, money } = i18n((await params).locale);
  const count = (await readCart()).reduce((sum, item) => sum + item.quantity, 0);
  return (
    <>
      <div className="notice">
        <ul className="wrap">
          {store.shipping.freeFrom && <li>{fill(m.freeFromAmount, { amount: money(store.shipping.freeFrom) })}</li>}
          {store.payments.map((p) => <li key={p.id}>{t(p.name)}</li>)}
        </ul>
      </div>
      <header className="wrap site-header">
        <Link href={`/${locale}`} className="logo">{t(store.name)}</Link>
        <Form action={`/${locale}`} role="search">
          <input type="search" name="q" aria-label={m.search} placeholder={m.searchPlaceholder} maxLength={80} />
        </Form>
        <nav>
          {store.locales.filter((l) => l !== locale).map((l) => (
            <LanguageLink key={l} locale={l} label={new Intl.DisplayNames([l], { type: "language" }).of(l) ?? l} />
          ))}
          <Link href={`/${locale}/track`}>{m.trackOrder}</Link>
          <Link href={`/${locale}/cart`}>
            {m.cart} <span className="count">{count}</span>
          </Link>
        </nav>
      </header>
      <main className="wrap">{children}</main>
      <footer className="wrap site-footer">
        {store.demo && (
          <>
            <span>{m.demoNotice}</span>
            <a href={m.servicesUrl}>{m.services}</a>
          </>
        )}
        <a href="https://cairobase.com">AI Ecommerce Kit by CairoBase</a>
      </footer>
    </>
  );
}
