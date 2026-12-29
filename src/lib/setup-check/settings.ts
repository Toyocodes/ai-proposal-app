import "server-only";

const REQUIRED_SETTINGS = [
  "ANTHROPIC_API_KEY",
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
  "GMAIL_USER",
  "GMAIL_APP_PASSWORD",
  "DEMO_ADMIN_EMAIL",
  "DEMO_SALESPERSON_EMAIL",
  "DEMO_MANAGER_EMAIL",
  "DEMO_PASSWORD",
  "APP_URL",
] as const;

/** Names only. Values never leave the server. */
export function listSettings() {
  return REQUIRED_SETTINGS.map((name) => ({ name, isSet: Boolean(process.env[name]?.trim()) }));
}
