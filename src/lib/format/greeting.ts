/** "Good morning, Tolu", using Lagos time wherever the server runs. */
export function greeting(fullName: string, now = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Africa/Lagos" }).format(now),
  );
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  return `Good ${part}, ${fullName.trim().split(/\s+/)[0]}`;
}
