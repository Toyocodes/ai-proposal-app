import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireEnv } from "@/lib/env/requireEnv";

/**
 * Bypasses the database's security rules, so check who is asking BEFORE using it.
 * The only place the secret key is used.
 */
export function createAdminClient() {
  return createClient(requireEnv("SUPABASE_URL"), requireEnv("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
