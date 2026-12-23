"use client";

import { usePathname } from "next/navigation";

export function LanguageLink({ locale, label }: { locale: string; label: string }) {
  const rest = usePathname().split("/").slice(2).join("/");
  // A full page load, because the document's language and direction change.
  return (
    <a href={`/${locale}${rest ? `/${rest}` : ""}`} hrefLang={locale} lang={locale}>
      {label}
    </a>
  );
}
