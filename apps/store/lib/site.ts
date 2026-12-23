import store from "@/store.config";

/** The public address of the store, without a slash at the end. */
export function siteUrl() {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/** Tells search engines which page this is, and where its translations are. */
export function alternates(locale: string, rest: string) {
  return {
    canonical: `/${locale}${rest}`,
    languages: Object.fromEntries(store.locales.map((l) => [l, `/${l}${rest}`])),
  };
}
