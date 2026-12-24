import { notFound } from "next/navigation";
import { formatMoney, intlLocale, text, type Text } from "@kit/core";
import { messages } from "@kit/locales/index";
import store from "@/store.config";

const rtl = new Set(["ar", "he", "fa", "ur"]);

export function direction(locale: string) {
  return rtl.has(locale) ? "rtl" : "ltr";
}

export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

export function i18n(locale: string) {
  const known = store.locales.includes(locale) ? locale : store.defaultLocale;
  return {
    locale: known,
    m: messages[known]!,
    t: (value: Text) => text(value, known),
    money: (amount: number) => formatMoney(amount, store.country.currency, known, store.country.code),
    date: (value: Date) =>
      new Intl.DateTimeFormat(intlLocale(known, store.country.code), {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: store.country.timeZone,
      }).format(value),
    /** A calendar day such as "2026-01-31". */
    day: (value: string) =>
      new Intl.DateTimeFormat(intlLocale(known, store.country.code), { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`)),
    taxName: text(store.country.tax.name, known),
  };
}

export async function pageI18n(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!store.locales.includes(locale)) notFound();
  return i18n(locale);
}
