import { defineStore } from "@kit/core";
import { cod } from "@kit/payments/cod";
import { electronics } from "@kit/presets/businesses/electronics";
import { sa } from "@kit/presets/countries/sa";
import { themes } from "@kit/presets/themes";
import { flatRate } from "@kit/shipping/flat-rate";

// Amounts are in halalas: 2500 is SAR 25. The prices here are examples to replace.
export default defineStore({
  name: { ar: "متجر الإلكترونيات", en: "Electronics Store" },
  country: sa,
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
  payments: [cod({ fee: 1500, maxTotal: 500000 })],
  shipping: flatRate({ price: 3500, regions: { "SA-01": 2000, "SA-02": 2500, "SA-04": 2500 }, freeFrom: 100000 }),
});
