import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "../globals.css";
import type { Metadata } from "next";
import { direction, fill, i18n } from "@/lib/i18n";
import { TextsProvider } from "@/components/texts";
import { siteUrl } from "@/lib/site";
import { themeCss } from "@/lib/theme";
import store from "@/store.config";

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
  const { locale, m } = i18n((await params).locale);
  const { notFound, notFoundHint, continueShopping, somethingWrong, tryAgain } = m;
  return (
    <html lang={locale} dir={direction(locale)}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss(store.theme) }} />
      </head>
      <body>
        <TextsProvider value={{ locale, notFound, notFoundHint, continueShopping, somethingWrong, tryAgain }}>{children}</TextsProvider>
      </body>
    </html>
  );
}
