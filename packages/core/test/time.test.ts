import { describe, expect, it } from "vitest";
import { fromLocalTime, toLocalTime } from "@kit/core";

describe("store time", () => {
  it("converts both ways", () => {
    expect(fromLocalTime("2026-01-31T14:05", "Asia/Riyadh")!.toISOString()).toBe("2026-01-31T11:05:00.000Z");
    expect(toLocalTime(new Date("2026-01-31T21:30:00Z"), "Asia/Riyadh")).toBe("2026-02-01T00:30");
  });
  it("follows daylight saving", () => {
    expect(fromLocalTime("2026-01-15T10:00", "Africa/Cairo")!.toISOString()).toBe("2026-01-15T08:00:00.000Z");
    expect(fromLocalTime("2026-07-15T10:00", "Africa/Cairo")!.toISOString()).toBe("2026-07-15T07:00:00.000Z");
    expect(fromLocalTime("2026-03-29T02:30", "Europe/Berlin")).toBeNull();
  });
  it("refuses anything else", () => {
    for (const bad of ["", "tomorrow", "2026-13-01T10:00", "2026-02-30T10:00"]) expect(fromLocalTime(bad, "Asia/Riyadh"), bad).toBeNull();
  });
});
