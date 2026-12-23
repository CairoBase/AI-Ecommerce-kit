import type { ShippingProvider } from "@kit/core";

export function flatRate(options: {
  /** Default price in minor units. */
  price: number;
  /** Different prices for some regions, or null for regions you do not serve. */
  regions?: Record<string, number | null>;
  /** Shipping is free from this subtotal. */
  freeFrom?: number;
}): ShippingProvider {
  return {
    id: "flat-rate",
    name: { ar: "توصيل عادي", en: "Standard delivery" },
    freeFrom: options.freeFrom,
    quote({ regionCode, subtotal }) {
      const price = options.regions?.[regionCode];
      if (price === null) return null;
      if (options.freeFrom !== undefined && subtotal >= options.freeFrom) return 0;
      return price ?? options.price;
    },
  };
}
