import "server-only";
import type { AuthError } from "@supabase/supabase-js";
import { RouteError } from "@/lib/api/RouteError";
import { explainFailure } from "@/lib/errors/explainFailure";
import { createSessionClient } from "@/lib/supabase/sessionClient";
import type { CurrentUser } from "@/types/user";
import { readProfile } from "./getCurrentUser";
import { DEACTIVATED_MESSAGE, NO_PROFILE_MESSAGE } from "./messages";

function toRouteError(error: AuthError): RouteError {
  switch (error.code) {
    case "invalid_credentials":
      return new RouteError(401, "invalid_credentials", "Email or password is incorrect.");
    case "user_banned":
      return new RouteError(403, "deactivated", DEACTIVATED_MESSAGE);
    case "over_request_rate_limit":
      return new RouteError(429, "too_many_tries", "Too many login attempts. Wait a minute and try again.", true);
    default:
      console.error("[auth] login failed", error);
      return new RouteError(502, "login_unavailable", `We couldn't log you in because ${explainFailure(error)}.`, true);
  }
}

/** Starts a session, but only for someone with an active profile. */
export async function logIn(email: string, password: string): Promise<CurrentUser> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw toRouteError(error);

  try {
    const user = await readProfile(supabase, data.user.id);
    if (!user) throw new RouteError(403, "no_profile", NO_PROFILE_MESSAGE);
    if (!user.isActive) throw new RouteError(403, "deactivated", DEACTIVATED_MESSAGE);
    return user;
  } catch (cause) {
    await supabase.auth.signOut({ scope: "local" });
    throw cause;
  }
}
