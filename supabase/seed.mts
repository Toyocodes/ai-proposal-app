// Creates or repairs the three demo accounts. Safe to run again.
// Run with: npm run seed
import { createClient } from "@supabase/supabase-js";

function setting(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is empty. Fill it in and run this again.`);
  return value;
}

async function main() {
  const url = setting("SUPABASE_URL");
  const secretKey = setting("SUPABASE_SECRET_KEY");
  const password = setting("DEMO_PASSWORD");
  const people = [
    { email: setting("DEMO_ADMIN_EMAIL"), fullName: "Femi Adeyinka", role: "admin" },
    { email: setting("DEMO_MANAGER_EMAIL"), fullName: "Ada Nwosu", role: "manager" },
    { email: setting("DEMO_SALESPERSON_EMAIL"), fullName: "Tolu Bakare", role: "salesperson" },
  ].map((person) => ({ ...person, email: person.email.toLowerCase() }));
  if (new Set(people.map((person) => person.email)).size !== people.length) {
    throw new Error("The three demo emails must all be different.");
  }

  const supabase = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const tables = await supabase.from("profiles").select("id").limit(1);
  if (tables.error) {
    throw new Error(`Can't read the profiles table. Has the migration been run? (${tables.error.message})`);
  }
  const accounts = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (accounts.error) throw new Error(`Can't list the accounts: ${accounts.error.message}`);

  for (const { email, fullName, role } of people) {
    const existing = accounts.data.users.find((user) => user.email === email);
    const saved = existing
      ? await supabase.auth.admin.updateUserById(existing.id, { password, email_confirm: true, ban_duration: "none" })
      : await supabase.auth.admin.createUser({ email, password, email_confirm: true });
    if (saved.error) throw new Error(`Couldn't save the ${role} account: ${saved.error.message}`);

    const profile = await supabase.from("profiles").upsert({
      id: saved.data.user.id,
      email,
      full_name: fullName,
      role,
      is_demo: true,
      is_active: true,
      deactivated_at: null,
      password_set_at: new Date().toISOString(),
    });
    if (profile.error) throw new Error(`Couldn't save the ${role} profile: ${profile.error.message}`);
    console.log(`${existing ? "Updated" : "Created"} demo ${role}: ${fullName}`);
  }

  const response = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: secretKey } });
  const settings = (await response.json().catch(() => null)) as { disable_signup?: boolean } | null;
  if (settings?.disable_signup === true) console.log("Public sign-up is off. Good.");
  else if (settings?.disable_signup === false) {
    console.warn("WARNING: public sign-up is still ON. Turn it off in Supabase under Authentication.");
  } else console.warn("Couldn't check whether public sign-up is off. Check it in Supabase under Authentication.");
}

main().catch((error) => {
  console.error(`Seed failed: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
});
