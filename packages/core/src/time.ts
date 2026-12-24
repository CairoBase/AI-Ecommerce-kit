/** A moment as "2026-01-31T14:05" on clocks in this time zone. This is what datetime-local inputs use. */
export function toLocalTime(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA-u-nu-latn", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** The reverse of toLocalTime. Returns null for text that is not a time, or one skipped by daylight saving. */
export function fromLocalTime(local: string, timeZone: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const wanted = Date.parse(`${local}Z`);
  if (Number.isNaN(wanted)) return null;
  let guess = wanted;
  // The second round corrects guesses that land on the other side of a clock change.
  for (let i = 0; i < 2; i++) guess += wanted - Date.parse(`${toLocalTime(new Date(guess), timeZone)}Z`);
  const date = new Date(guess);
  return toLocalTime(date, timeZone) === local ? date : null;
}
