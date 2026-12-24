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

/** Colours are any CSS colour. Every page takes its look from these values. */
export interface Theme {
  /** Sets dark form controls and scroll bars. */
  dark?: boolean;
  ink: string;
  muted: string;
  paper: string;
  /** Background of cards, summaries and pictures. */
  panel: string;
  panelHover: string;
  line: string;
  /** Border of inputs. */
  field: string;
  accent: string;
  accentHover: string;
  onAccent: string;
  sale: string;
  onSale: string;
  /** The strip at the top of the store. */
  bar: string;
  onBar: string;
  /** Corner size, such as "8px" or "0". */
  radius: string;
  /** CSS font-family. The default is IBM Plex Sans Arabic, which covers Arabic and Latin. */
  font?: string;
}

/** Parts of the home page. Each type has a component in apps/store/components/sections.tsx. */
export type HomeSection =
  | { type: "hero"; hidden?: boolean; title?: Text; text?: Text; image?: string }
  | { type: "categories"; hidden?: boolean }
  | { type: "products"; hidden?: boolean; title?: Text; category?: string; sale?: boolean; limit?: number }
  /** Links starting with "/" get the visitor's language added: "/c/audio" becomes "/ar/c/audio". */
  | { type: "banner"; hidden?: boolean; title: Text; text?: Text; image?: string; link?: { href: string; label: Text } };

export interface Region {
  code: string;
  name: Text;
}

export interface CountryPreset {
  code: string;
  name: Text;
  currency: Currency;
  /** IANA name, such as "Asia/Riyadh". Reports and schedules use it. */
  timeZone: string;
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
