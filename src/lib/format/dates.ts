const LAGOS = "Africa/Lagos";

/** "2026-12-29" becomes "29 December 2026". A plain date has no time zone, so it never shifts. */
export function formatDay(date: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

/** "Today, 10:42" or "29 Dec, 16:05", in Lagos time. */
export function formatMoment(moment: string, now = new Date()) {
  const date = new Date(moment);
  const day = (value: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: LAGOS }).format(value);
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: LAGOS }).format(date);
  if (day(date) === day(now)) return `Today, ${time}`;
  return `${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: LAGOS }).format(date)}, ${time}`;
}
