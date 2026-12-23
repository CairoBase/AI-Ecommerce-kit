import { describe, expect, it } from "vitest";
import { validateFields } from "@kit/core";
import { sa } from "@kit/presets/countries/sa";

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
