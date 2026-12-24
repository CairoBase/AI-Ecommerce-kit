import { latinDigits, type CountryPreset } from "@kit/core";

export const eg: CountryPreset = {
  code: "EG",
  name: { ar: "مصر", en: "Egypt" },
  currency: { code: "EGP", decimals: 2 },
  timeZone: "Africa/Cairo",
  demoPriceMultiplier: 13,
  tax: {
    name: { ar: "ضريبة القيمة المضافة", en: "VAT" },
    // The general rate. Some goods carry a schedule tax as well or instead,
    // so check your own products with an accountant.
    rateBps: 1400,
    source: "https://eta.gov.eg/sites/default/files/2024-02/Law-english-no.67-2016.pdf.pdf",
    reviewedAt: "2026-12-23",
  },
  phone: {
    label: { ar: "رقم الموبايل", en: "Mobile number" },
    placeholder: "01XXXXXXXXX",
    normalize(input) {
      const digits = latinDigits(input).replace(/[\s()+-]/g, "");
      const match = /^(?:0020|20|0)?(1[0125]\d{8})$/.exec(digits);
      return match ? `+20${match[1]}` : null;
    },
  },
  regionLabel: { ar: "المحافظة", en: "Governorate" },
  regions: [
    { code: "EG-C", name: { ar: "القاهرة", en: "Cairo" } },
    { code: "EG-GZ", name: { ar: "الجيزة", en: "Giza" } },
    { code: "EG-ALX", name: { ar: "الإسكندرية", en: "Alexandria" } },
    { code: "EG-KB", name: { ar: "القليوبية", en: "Qalyubia" } },
    { code: "EG-SHR", name: { ar: "الشرقية", en: "Sharqia" } },
    { code: "EG-DK", name: { ar: "الدقهلية", en: "Dakahlia" } },
    { code: "EG-GH", name: { ar: "الغربية", en: "Gharbia" } },
    { code: "EG-MNF", name: { ar: "المنوفية", en: "Monufia" } },
    { code: "EG-BH", name: { ar: "البحيرة", en: "Beheira" } },
    { code: "EG-KFS", name: { ar: "كفر الشيخ", en: "Kafr El Sheikh" } },
    { code: "EG-DT", name: { ar: "دمياط", en: "Damietta" } },
    { code: "EG-PTS", name: { ar: "بورسعيد", en: "Port Said" } },
    { code: "EG-IS", name: { ar: "الإسماعيلية", en: "Ismailia" } },
    { code: "EG-SUZ", name: { ar: "السويس", en: "Suez" } },
    { code: "EG-FYM", name: { ar: "الفيوم", en: "Faiyum" } },
    { code: "EG-BNS", name: { ar: "بني سويف", en: "Beni Suef" } },
    { code: "EG-MN", name: { ar: "المنيا", en: "Minya" } },
    { code: "EG-AST", name: { ar: "أسيوط", en: "Asyut" } },
    { code: "EG-SHG", name: { ar: "سوهاج", en: "Sohag" } },
    { code: "EG-KN", name: { ar: "قنا", en: "Qena" } },
    { code: "EG-LX", name: { ar: "الأقصر", en: "Luxor" } },
    { code: "EG-ASN", name: { ar: "أسوان", en: "Aswan" } },
    { code: "EG-BA", name: { ar: "البحر الأحمر", en: "Red Sea" } },
    { code: "EG-MT", name: { ar: "مطروح", en: "Matrouh" } },
    { code: "EG-WAD", name: { ar: "الوادي الجديد", en: "New Valley" } },
    { code: "EG-SIN", name: { ar: "شمال سيناء", en: "North Sinai" } },
    { code: "EG-JS", name: { ar: "جنوب سيناء", en: "South Sinai" } },
  ],
  addressFields: [
    { key: "city", label: { ar: "المدينة أو المركز", en: "City or district" }, required: true },
    { key: "area", label: { ar: "الحي أو المنطقة", en: "Neighbourhood" }, required: true },
    { key: "street", label: { ar: "الشارع", en: "Street" }, required: true },
    { key: "building", label: { ar: "رقم العمارة", en: "Building" }, required: true },
    { key: "floor", label: { ar: "الدور", en: "Floor" }, required: false },
    { key: "apartment", label: { ar: "رقم الشقة", en: "Apartment" }, required: false },
    {
      key: "landmark",
      label: { ar: "علامة مميزة", en: "Landmark" },
      hint: { ar: "مثل: بجوار مسجد أو صيدلية", en: "For example, next to a mosque or pharmacy" },
      required: false,
    },
    {
      key: "postalCode",
      label: { ar: "الرمز البريدي", en: "Postal code" },
      hint: { ar: "5 أرقام", en: "5 digits" },
      required: false,
      pattern: "\\d{5}",
      inputMode: "numeric",
    },
  ],
};
