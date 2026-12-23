import { describe, expect, it } from "vitest";
import { calculateTotals, formatMoney, includedTax, nextStatuses, toMajor, toMinor, validateFields } from "@kit/core";
import { flatRate } from "@kit/shipping/flat-rate";
import { eg } from "@kit/presets/countries/eg";
import { sa } from "@kit/presets/countries/sa";

const SAR = sa.currency;
const KWD = { code: "KWD", decimals: 3 };
const JPY = { code: "JPY", decimals: 0 };

describe("money", () => {
  it("converts to minor units using each currency's decimals", () => {
    expect(toMinor("149.5", SAR)).toBe(14950);
    expect(toMinor("1.234", KWD)).toBe(1234);
    expect(toMinor(500, JPY)).toBe(500);
    expect(toMinor("19.99", SAR)).toBe(1999);
  });
  it("rejects invalid amounts instead of rounding them", () => {
    for (const bad of ["1.999", "-5", "abc", "", "1e3", "1,5"]) expect(toMinor(bad, SAR)).toBeNull();
    expect(toMinor("1.5", JPY)).toBeNull();
  });
  it("converts back for forms", () => expect(toMajor(14950, SAR)).toBe("149.50"));
  it("uses Latin digits in Arabic", () => {
    expect(formatMoney(129900, SAR, "ar", "SA")).toContain("1,299");
    expect(formatMoney(14950, SAR, "en", "SA")).toContain("149.50");
  });
});

describe("pricing", () => {
  it("extracts VAT from inclusive prices", () => {
    expect(includedTax(11500, 1500)).toBe(1500);
    expect(includedTax(10000, 1500)).toBe(1304); // 1304.35
    expect(includedTax(100, 1500)).toBe(13); // 13.04
    expect(includedTax(23, 1500)).toBe(3);
    expect(includedTax(0, 1500)).toBe(0);
  });
  it("adds shipping and fees, and never adds VAT on top", () => {
    const totals = calculateTotals({
      lines: [{ unitPrice: 14950, quantity: 2 }, { unitPrice: 22900, quantity: 1 }],
      shipping: 2500,
      paymentFee: 1500,
      taxRateBps: 1500,
    });
    expect(totals).toEqual({ subtotal: 52800, shipping: 2500, paymentFee: 1500, total: 56800, taxIncluded: 7409 });
  });
});

describe("flat rate shipping", () => {
  const shipping = flatRate({ price: 2500, regions: { "SA-01": 1500, "SA-10": null }, freeFrom: 50000 });
  it("uses the region price, then the default", () => {
    expect(shipping.quote({ regionCode: "SA-01", subtotal: 100 })).toBe(1500);
    expect(shipping.quote({ regionCode: "SA-02", subtotal: 100 })).toBe(2500);
  });
  it("is free from the threshold, except where not served", () => {
    expect(shipping.quote({ regionCode: "SA-02", subtotal: 50000 })).toBe(0);
    expect(shipping.quote({ regionCode: "SA-10", subtotal: 50000 })).toBeNull();
  });
});

describe.each([sa, eg])("$code preset", (country) => {
  it("has unique region codes and address keys", () => {
    for (const keys of [country.regions.map((r) => r.code), country.addressFields.map((f) => f.key)])
      expect(new Set(keys).size).toBe(keys.length);
  });
  it("cites its tax source", () => {
    expect(country.tax.source).toMatch(/^https:/);
    expect(country.tax.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("has Arabic and English text everywhere", () => {
    const texts = [country.name, country.tax.name, country.phone.label, country.regionLabel, ...country.regions.map((r) => r.name), ...country.addressFields.flatMap((f) => (f.hint ? [f.label, f.hint] : [f.label]))];
    for (const value of texts) expect(value).toEqual({ ar: expect.stringMatching(/./), en: expect.stringMatching(/./) });
  });
});

describe("Egypt preset", () => {
  it("has the 27 governorates", () => expect(eg.regions).toHaveLength(27));
  it("normalizes mobile numbers, including Arabic digits", () => {
    for (const input of ["01012345678", "1012345678", "+20 101 234 5678", "00201012345678", "٠١٠١٢٣٤٥٦٧٨"])
      expect(eg.phone.normalize(input)).toBe("+201012345678");
    for (const input of ["0212345678", "01312345678", "0101234567", "0512345678", ""]) expect(eg.phone.normalize(input)).toBeNull();
  });
  it("needs a street address but not a postal code", () => {
    const good = { city: "مدينة نصر", area: "الحي السابع", street: "شارع تجريبي", building: "12" };
    expect(validateFields(eg.addressFields, good).errors).toEqual([]);
    expect(validateFields(eg.addressFields, { ...good, building: "", postalCode: "123" }).errors).toEqual(["building", "postalCode"]);
  });
  it("extracts 14% VAT", () => expect(includedTax(11400, eg.tax.rateBps)).toBe(1400));
});

describe("Saudi Arabia preset", () => {
  it("has the 13 regions, each with a unique code", () => {
    expect(new Set(sa.regions.map((r) => r.code)).size).toBe(13);
  });
  it("normalizes mobile numbers, including Arabic digits", () => {
    for (const input of ["0512345678", "512345678", "+966 51 234 5678", "00966512345678", "٠٥١٢٣٤٥٦٧٨"])
      expect(sa.phone.normalize(input)).toBe("+966512345678");
    for (const input of ["0112345678", "05123", "+20 100 000 0000", ""]) expect(sa.phone.normalize(input)).toBeNull();
  });
  it("validates the National Address", () => {
    const good = { shortAddress: "rrrd2929", city: "الرياض", district: "العارض", street: "ريحانة بنت زيد", building: "2929", secondary: "8118", postalCode: "13337" };
    expect(validateFields(sa.addressFields, good)).toMatchObject({ errors: [], values: { shortAddress: "RRRD2929" } });
    expect(validateFields(sa.addressFields, { ...good, postalCode: "1333", street: " " }).errors).toEqual(["street", "postalCode"]);
  });
});

it("does not let finished orders change", () => {
  expect(nextStatuses("delivered")).toEqual([]);
  expect(nextStatuses("pending")).not.toContain("delivered");
});
