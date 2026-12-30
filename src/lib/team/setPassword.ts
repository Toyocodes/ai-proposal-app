import "server-only";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { z } from "zod";
import { RouteError } from "@/lib/api/RouteError";
import { DEACTIVATED_MESSAGE } from "@/lib/auth/messages";
import { logIn } from "@/lib/auth/logIn";
import { HOME_FOR_ROLE } from "@/lib/auth/roles";
import { alertOwner } from "@/lib/email/alertOwner";
import { DatabaseError } from "@/lib/errors/DatabaseError";
import { explainFailure } from "@/lib/errors/explainFailure";
import { createAdminClient } from "@/lib/supabase/adminClient";
import { callDatabase } from "@/lib/supabase/callDatabase";
import { logTeamFailure } from "./logTeamFailure";

export const setPasswordSchema = z.object({
  token: z.string("This link is incomplete. Open it again from your email.").min(20, "This link is incomplete. Open it again from your email.").max(200),
  password: z
    .string("Choose a password.")
    .min(10, "Use at least 10 characters.")
    // Supabase ignores anything after 72 bytes, so a longer one would be weaker than it looks.
    .refine((password) => Buffer.byteLength(password) <= 72, "That password is too long. Use up to 72 characters."),
});

/** Uses up the one-time link and says whose it is. */
async function redeem(token: string): Promise<{ id: string; email: string }> {
  // This client is only for the link, because checking it logs the client in as that person.
  const { data, error } = await createAdminClient().auth.verifyOtp({ type: "recovery", token_hash: token });
  if (!error && data.user) return { id: data.user.id, email: data.user.email ?? "" };
  if (error && isAuthRetryableFetchError(error)) throw error;
  await logTeamFailure({ actorId: null, event: "link_failed", message: "Someone opened a password link that has expired or was already used.", error });
  throw new RouteError(410, "link_expired", "This link has expired or was already used. Ask an admin for a new one.");
}

/** Saves the person's own password, marks them as joined, and logs them in. Returns where to go next. */
export async function setPassword({ token, password }: z.infer<typeof setPasswordSchema>): Promise<string> {
  const { id, email } = await redeem(token);
  try {
    const supabase = createAdminClient();
    const profile = await supabase.from("profiles").select("id, is_active").eq("id", id).maybeSingle();
    if (profile.error) throw new DatabaseError("Reading the profile failed", profile.error);
    if (!profile.data?.is_active) throw new RouteError(403, "deactivated", DEACTIVATED_MESSAGE);
    const { error } = await supabase.auth.admin.updateUserById(id, { password });
    if (error) throw error;
  } catch (error) {
    if (error instanceof RouteError) throw error;
    await logTeamFailure({ actorId: null, personId: id, event: "password_failed", message: `A new password wasn't saved because ${explainFailure(error)}.`, error });
    // The link works once, so trying again with it can't succeed.
    const isWeak = (error as { code?: string }).code === "weak_password";
    const reason = isWeak ? "it's too easy to guess" : explainFailure(error);
    throw new RouteError(500, "password_not_saved", `Your password wasn't saved because ${reason}. This link can't be used again, so ask an admin for a new one.`);
  }

  // From here the password works, so nothing below may say that it failed.
  await callDatabase("join_team", { p_person: id }).catch((error) =>
    alertOwner(`${email} set their password, but the Team page still says they're invited`, error),
  );
  try {
    return HOME_FOR_ROLE[(await logIn(email, password)).role];
  } catch (error) {
    console.error("[team] logging in after setting the password failed", error);
    return "/login";
  }
}
