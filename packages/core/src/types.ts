/** Text in several languages, keyed by locale code. */
export type Text = Record<string, string>;

export interface Currency {
  code: string;
  /** Decimal places: SAR 2, KWD 3, JPY 0. */
  decimals: number;
}

export interface Field {
  key: string;
  label: Text;
  hint?: Text;
  required: boolean;
  /** Source of a regular expression that the whole value must match. */
  pattern?: string;
  inputMode?: "text" | "numeric";
  uppercase?: boolean;
}

export interface Region {
  code: string;
  name: Text;
}

export interface CountryPreset {
  code: string;
  name: Text;
  currency: Currency;
  /** Turns the demo catalogue's riyal prices into believable local ones. Not an exchange rate. */
  demoPriceMultiplier: number;
  tax: {
    name: Text;
    /** Basis points: 1500 is 15%. */
    rateBps: number;
    /** Where the rate comes from, and when it was last checked. */
    source: string;
    reviewedAt: string;
  };
  phone: { label: Text; placeholder: string; normalize(input: string): string | null };
  /** What a region is called: region, governorate, state... */
  regionLabel: Text;
  regions: Region[];
  addressFields: Field[];
}

export interface DemoProduct {
  slug: string;
  category: string;
  name: Text;
  description: Text;
  imageUrl: string;
  attributes: Record<string, string>;
  /** Prices are in riyals; see CountryPreset.demoPriceMultiplier. */
  variants: { sku: string; label: Text; price: number; compareAtPrice?: number; stock: number }[];
}

export interface BusinessPreset {
  id: string;
  name: Text;
  /** Extra product fields, shown in the admin form and on the product page. */
  attributes: Field[];
  /** Attribute keys shown on product cards. */
  cardAttributes: string[];
  demo: { categories: { slug: string; name: Text }[]; products: DemoProduct[] };
}

export interface ShippingProvider {
  id: string;
  name: Text;
  /** Tax-inclusive price in minor units, or null when the region is not served. */
  quote(input: { regionCode: string; subtotal: number }): number | null;
  /** Subtotal, in minor units, from which delivery is free. Shown to customers. */
  freeFrom?: number;
}

/** Online gateways arrive in phase 3 and will extend this with sessions and webhooks. */
export interface PaymentProvider {
  id: string;
  name: Text;
  description: Text;
  /** Tax-inclusive fee in minor units added to the order. */
  fee: number;
  /** Largest order total, in minor units, that this method accepts. */
  maxTotal?: number;
  /** When the order counts as paid. */
  settlesOn: "delivery";
}
