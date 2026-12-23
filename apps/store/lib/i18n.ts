import { notFound } from "next/navigation";
import { formatMoney, intlLocale, text, type Text } from "@kit/core";
import { ar } from "@kit/locales/ar";
import { en, type Messages } from "@kit/locales/en";
import store from "@/store.config";

const messages: Record<string, Messages> = { ar, en };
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
      new Intl.DateTimeFormat(intlLocale(known, store.country.code), { dateStyle: "medium", timeStyle: "short" }).format(value),
    taxName: text(store.country.tax.name, known),
  };
}

export async function pageI18n(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!store.locales.includes(locale)) notFound();
  return i18n(locale);
}
