import { defineStore } from "@kit/core";
import { cod } from "@kit/payments/cod";
import { electronics } from "@kit/presets/businesses/electronics";
import { eg } from "@kit/presets/countries/eg";
import { themes } from "@kit/presets/themes";
import { flatRate } from "@kit/shipping/flat-rate";

// To open an Egyptian store, copy this file over ../store.config.ts.
// Use a new database: saved prices are not converted between currencies.
// Amounts are in piastres: 7000 is EGP 70. The prices here are examples to replace.
export default defineStore({
  name: { ar: "متجر الإلكترونيات", en: "Electronics Store" },
  country: eg,
  business: electronics,
  locales: ["ar", "en"],
  defaultLocale: "ar",
  // emerald, cobalt or night. Add your own in presets/themes.ts.
  theme: themes.emerald,
  // Reorder, remove or repeat these. Other sections: banner.
  home: [
    { type: "hero" },
    { type: "categories" },
    { type: "products", sale: true, limit: 4 },
    { type: "products", limit: 8 },
  ],
  // Set to false before launch. Hides the demo notice and services link.
  demo: true,
  payments: [cod({ fee: 2000, maxTotal: 6000000 })],
  shipping: flatRate({
    price: 8500,
    regions: { "EG-C": 6000, "EG-GZ": 6000, "EG-ALX": 7000, "EG-BA": 12000, "EG-MT": 12000, "EG-WAD": 12000, "EG-SIN": 12000, "EG-JS": 12000 },
    freeFrom: 2000000,
  }),
});
