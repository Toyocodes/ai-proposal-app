import "server-only";
import { RouteError } from "@/lib/api/RouteError";
import { requireRole } from "@/lib/auth/requireRole";
import { loadReview } from "./loadReview";

/** For API routes: the logged-in manager and the submission they opened. */
export async function requireReview(id: string) {
  const user = await requireRole("manager");
  const review = await loadReview(id, user.id);
  if (!review) throw new RouteError(404, "review_not_found", "We couldn't find this submission. The link may be incomplete.");
  return { user, review };
}
