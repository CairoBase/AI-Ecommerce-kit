import type { BusinessPreset, CountryPreset, Field, HomeSection, PaymentProvider, ShippingProvider, Text, Theme } from "./types";

export interface StoreConfig {
  name: Text;
  country: CountryPreset;
  business: BusinessPreset;
  locales: string[];
  defaultLocale: string;
  theme: Theme;
  /** The home page, from top to bottom, until one is published from the admin area. */
  home: HomeSection[];
  payments: PaymentProvider[];
  shipping: ShippingProvider;
  /** Shows the demo notice and the CairoBase services link in the footer. Set to false before launch. */
  demo?: boolean;
}

export function defineStore(config: StoreConfig): StoreConfig {
  if (!config.locales.includes(config.defaultLocale)) throw new Error("defaultLocale must be listed in locales");
  if (config.payments.length === 0) throw new Error("Add at least one payment method");
  return config;
}

export function text(value: Text, locale: string): string {
  return value[locale] || value.en || Object.values(value)[0] || "";
}

/** Checks values against preset fields. Returns clean values, plus the keys that failed. */
export function validateFields(fields: Field[], input: Record<string, unknown>) {
  const values: Record<string, string> = {};
  const errors: string[] = [];
  for (const field of fields) {
    let value = String(input[field.key] ?? "").trim();
    if (field.uppercase) value = value.toUpperCase();
    if (value === "") {
      if (field.required) errors.push(field.key);
      continue;
    }
    if (value.length > 300 || (field.pattern && !new RegExp(`^(?:${field.pattern})$`).test(value))) {
      errors.push(field.key);
      continue;
    }
    values[field.key] = value;
  }
  return { values, errors };
}

/** Arabic keyboards type Arabic-Indic digits; store and validate Latin ones. */
export function latinDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}
