import { describe, expect, it } from "vitest";
import { includedTax, validateFields } from "@kit/core";
import { eg } from "@kit/presets/countries/eg";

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
