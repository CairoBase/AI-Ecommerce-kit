import { latinDigits, type CountryPreset } from "@kit/core";

export const sa: CountryPreset = {
  code: "SA",
  name: { ar: "المملكة العربية السعودية", en: "Saudi Arabia" },
  currency: { code: "SAR", decimals: 2 },
  timeZone: "Asia/Riyadh",
  demoPriceMultiplier: 1,
  tax: {
    name: { ar: "ضريبة القيمة المضافة", en: "VAT" },
    rateBps: 1500,
    source: "https://zatca.gov.sa/en/rulesregulations/vat/pages/about-vat.aspx",
    reviewedAt: "2026-12-23",
  },
  phone: {
    label: { ar: "رقم الجوال", en: "Mobile number" },
    placeholder: "05XXXXXXXX",
    normalize(input) {
      const digits = latinDigits(input).replace(/[\s()+-]/g, "");
      const match = /^(?:00966|966|0)?(5\d{8})$/.exec(digits);
      return match ? `+966${match[1]}` : null;
    },
  },
  regionLabel: { ar: "المنطقة", en: "Region" },
  regions: [
    { code: "SA-01", name: { ar: "الرياض", en: "Riyadh" } },
    { code: "SA-02", name: { ar: "مكة المكرمة", en: "Makkah" } },
    { code: "SA-03", name: { ar: "المدينة المنورة", en: "Madinah" } },
    { code: "SA-04", name: { ar: "المنطقة الشرقية", en: "Eastern Province" } },
    { code: "SA-05", name: { ar: "القصيم", en: "Qassim" } },
    { code: "SA-06", name: { ar: "حائل", en: "Hail" } },
    { code: "SA-07", name: { ar: "تبوك", en: "Tabuk" } },
    { code: "SA-08", name: { ar: "الحدود الشمالية", en: "Northern Borders" } },
    { code: "SA-09", name: { ar: "جازان", en: "Jazan" } },
    { code: "SA-10", name: { ar: "نجران", en: "Najran" } },
    { code: "SA-11", name: { ar: "الباحة", en: "Al Bahah" } },
    { code: "SA-12", name: { ar: "الجوف", en: "Al Jawf" } },
    { code: "SA-14", name: { ar: "عسير", en: "Asir" } },
  ],
  // National Address. Carriers have needed a valid one for parcels since 2026-01-01.
  // https://saudigazette.com.sa/article/657494
  addressFields: [
    {
      key: "shortAddress",
      label: { ar: "العنوان الوطني المختصر", en: "Short National Address" },
      hint: { ar: "4 أحرف و4 أرقام، مثل ABCD1234", en: "4 letters and 4 digits, like ABCD1234" },
      required: true,
      pattern: "[A-Z]{4}\\d{4}",
      uppercase: true,
    },
    { key: "city", label: { ar: "المدينة", en: "City" }, required: true },
    { key: "district", label: { ar: "الحي", en: "District" }, required: true },
    { key: "street", label: { ar: "الشارع", en: "Street" }, required: true },
    {
      key: "building",
      label: { ar: "رقم المبنى", en: "Building number" },
      hint: { ar: "4 أرقام", en: "4 digits" },
      required: true,
      pattern: "\\d{4}",
      inputMode: "numeric",
    },
    {
      key: "secondary",
      label: { ar: "الرقم الفرعي", en: "Secondary number" },
      hint: { ar: "4 أرقام", en: "4 digits" },
      required: true,
      pattern: "\\d{4}",
      inputMode: "numeric",
    },
    {
      key: "postalCode",
      label: { ar: "الرمز البريدي", en: "Postal code" },
      hint: { ar: "5 أرقام", en: "5 digits" },
      required: true,
      pattern: "\\d{5}",
      inputMode: "numeric",
    },
  ],
};
