import "server-only";
import { randomBytes } from "node:crypto";
import type { AuthError } from "@supabase/supabase-js";
import { RouteError } from "@/lib/api/RouteError";
import { createAdminClient } from "@/lib/supabase/adminClient";

/** Nobody ever sees this. The person replaces it with their own. */
const randomPassword = () => randomBytes(32).toString("base64url");

/** Asks Supabase for a one-time link. It cancels any earlier one. Supabase doesn't email it: we do. */
export async function createPasswordLink(email: string): Promise<{ token: string; accountId: string }> {
  const { data, error } = await createAdminClient().auth.admin.generateLink({ type: "recovery", email });
  if (error) throw error;
  return { token: data.properties.hashed_token, accountId: data.user.id };
}

function explainRejected(error: AuthError): unknown {
  if (error.code !== "email_address_invalid" && error.code !== "validation_failed") return error;
  const message = "This person wasn't added, because their email address wasn't accepted. Check it for a typing mistake.";
  return new RouteError(400, "email_not_accepted", message, false, `${error.code}: ${error.message}`);
}

/** Creates the login account, and returns its id. */
export async function createAccount(email: string): Promise<string> {
  const { auth } = createAdminClient();
  const created = await auth.admin.createUser({ email, password: randomPassword(), email_confirm: true });
  if (!created.error) return created.data.user.id;
  if (created.error.code !== "email_exists") throw explainRejected(created.error);

  // Nobody on the team has this email, so it was left behind by an attempt that stopped halfway. Use it.
  const { accountId } = await createPasswordLink(email);
  const { error } = await auth.admin.updateUserById(accountId, { password: randomPassword(), email_confirm: true });
  if (error) throw error;
  return accountId;
}

/** Undoes createAccount. The database refuses to delete anyone who is really on the team. */
export async function removeAccount(id: string): Promise<void> {
  const { error } = await createAdminClient().auth.admin.deleteUser(id);
  if (error) console.error(`[team] the unfinished account ${id} couldn't be removed`, error);
}
