/** Only allows paths inside this app, so a crafted login link can't send someone to another site. */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/")) return null;
  const base = "https://app.invalid";
  try {
    const url = new URL(next, base);
    // Paths like "//evil.com" and "/\evil.com" change the address, so they fail this check.
    return url.origin === base ? url.pathname + url.search : null;
  } catch {
    return null;
  }
}
