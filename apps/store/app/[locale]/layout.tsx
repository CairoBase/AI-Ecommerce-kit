import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "../globals.css";
import type { Metadata } from "next";
import { direction, fill, i18n } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import store from "@/store.config";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { m, t } = i18n((await params).locale);
  const name = t(store.name);
  return {
    metadataBase: new URL(siteUrl()),
    openGraph: { siteName: name, locale: (await params).locale, type: "website" },
    title: { default: name, template: `%s | ${name}` },
    description: fill(m.tagline, { country: t(store.country.name) }),
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = i18n((await params).locale);
  return (
    <html lang={locale} dir={direction(locale)}>
      <body>{children}</body>
    </html>
  );
}
