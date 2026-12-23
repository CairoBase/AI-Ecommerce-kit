import type { Currency } from "./types";

// Money is always an integer in the currency's smallest unit (halalas for SAR).

export function toMinor(input: string | number, currency: Currency): number | null {
  const match = /^(\d{1,9})(?:\.(\d+))?$/.exec(String(input).trim());
  if (!match) return null;
  const fraction = match[2] ?? "";
  if (fraction.length > currency.decimals) return null;
  return Number(match[1] + fraction.padEnd(currency.decimals, "0"));
}

export function toMajor(amount: number, currency: Currency): string {
  return (amount / 10 ** currency.decimals).toFixed(currency.decimals);
}

/** Forces Latin digits and the Gregorian calendar, which "ar-SA" does not default to. */
export function intlLocale(locale: string, country: string): string {
  return `${locale}-${country}-u-ca-gregory-nu-latn`;
}

export function formatMoney(amount: number, currency: Currency, locale: string, country: string): string {
  const whole = amount % 10 ** currency.decimals === 0;
  return new Intl.NumberFormat(intlLocale(locale, country), {
    style: "currency",
    currency: currency.code,
    minimumFractionDigits: whole ? 0 : currency.decimals,
    maximumFractionDigits: currency.decimals,
  }).format(amount / 10 ** currency.decimals);
}
