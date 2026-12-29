import "server-only";
import { isAuthRetryableFetchError, type SupabaseClient } from "@supabase/supabase-js";
import { cache } from "react";
import { DatabaseError } from "@/lib/errors/DatabaseError";
import { createSessionClient } from "@/lib/supabase/sessionClient";
import type { CurrentUser } from "@/types/user";

/** The security rules let everyone read their own profile, even when deactivated. */
export async function readProfile(supabase: SupabaseClient, id: string): Promise<CurrentUser | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, is_active, is_demo")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new DatabaseError("Reading the profile failed", error);
  if (!data) return null;

  return {
    id: data.id,
    fullName: data.full_name,
    email: data.email,
    role: data.role,
    isActive: data.is_active,
    isDemo: data.is_demo,
  };
}

/**
 * Who is asking, read fresh from the database on every request, so a role change or
 * deactivation takes effect at once. Callers must check isActive. Throws if we can't find out.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error && isAuthRetryableFetchError(error)) throw error;
  if (!data?.claims) return null;
  return readProfile(supabase, data.claims.sub);
});
