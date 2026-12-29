import "server-only";

/** Reads a server setting, or fails with its name so the cause is obvious in the logs. */
export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}
