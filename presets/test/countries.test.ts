import { describe, expect, it } from "vitest";
import type { CountryPreset } from "@kit/core";

// Checks every file in presets/countries, so a new country is covered automatically.
const modules = import.meta.glob<Record<string, CountryPreset>>("../countries/*.ts", { eager: true });
const countries = Object.values(modules).flatMap((m) => Object.values(m));

describe.each(countries)("$code preset", (country) => {
  it("has unique region codes and address keys", () => {
    for (const keys of [country.regions.map((r) => r.code), country.addressFields.map((f) => f.key)])
      expect(new Set(keys).size).toBe(keys.length);
  });
  it("cites its tax source", () => {
    expect(() => new Intl.DateTimeFormat("en", { timeZone: country.timeZone })).not.toThrow();
    expect(country.tax.source).toMatch(/^https:/);
    expect(country.tax.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("has Arabic and English text everywhere", () => {
    const texts = [country.name, country.tax.name, country.phone.label, country.regionLabel, ...country.regions.map((r) => r.name), ...country.addressFields.flatMap((f) => (f.hint ? [f.label, f.hint] : [f.label]))];
    for (const value of texts) expect(value).toEqual({ ar: expect.stringMatching(/./), en: expect.stringMatching(/./) });
  });
});
