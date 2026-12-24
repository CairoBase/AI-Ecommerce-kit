import { describe, expect, it } from "vitest";
import { barDays, periods, readLayout, widgets } from "../lib/dashboard";

describe("dashboard layout", () => {
  it("shows everything until it is changed, and nothing when emptied", () => {
    expect(readLayout(undefined).map((w) => w.type)).toEqual([...widgets]);
    expect(readLayout([])).toEqual([]);
  });
  it("reads layouts saved by the first version", () => {
    expect(readLayout(["sales", "note"])).toEqual([{ id: "sales", type: "sales", size: "wide" }, { id: "note", type: "note", size: "small" }]);
  });
  it("skips widgets that no longer exist", () => {
    const kept = { id: "a", type: "top", size: "small", days: 7 };
    expect(readLayout([kept, { id: "b", type: "gone", size: "small" }, null, "gone"])).toEqual([kept]);
  });
  it("splits each period into whole bars", () => {
    for (const days of periods) expect(days % barDays[days]).toBe(0);
  });
});
