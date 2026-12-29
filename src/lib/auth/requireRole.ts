import "server-only";
import { RouteError } from "@/lib/api/RouteError";
import type { CurrentUser, Role } from "@/types/user";
import { getCurrentUser } from "./getCurrentUser";
import { DEACTIVATED_MESSAGE } from "./messages";

/** For API routes: use inside apiRoute(), which turns the error into a response. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new RouteError(401, "signed_out", "You've been logged out, so nothing was changed. Log in and try again.");
  if (!user.isActive) throw new RouteError(403, "deactivated", DEACTIVATED_MESSAGE);
  return user;
}

export async function requireRole(...allowed: Role[]): Promise<CurrentUser> {
  const user = await requireUser();
  if (!allowed.includes(user.role)) {
    throw new RouteError(403, "wrong_role", `Only a ${allowed.join(" or ")} can do this. You're logged in as ${user.role === "admin" ? "an" : "a"} ${user.role}.`);
  }
  return user;
}
