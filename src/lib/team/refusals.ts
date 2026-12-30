import "server-only";
import { RouteError } from "@/lib/api/RouteError";

const REFUSALS: Record<string, [status: number, message: string]> = {
  not_on_team_page: [403, "Nothing was changed, because only an admin or a manager can do this."],
  admins_only: [403, "Nothing was changed, because only an admin can do this."],
  salespeople_only: [403, "Nothing was changed, because managers can only add salespeople. Ask an admin to add a manager or an admin."],
  person_not_found: [404, "Nothing was changed, because we couldn't find this person. Reload the page and try again."],
  email_taken: [409, "Someone with this email is already on the team, so nobody was added."],
  invite_limit: [429, "Nothing was sent, because you've reached today's limit of 10 invitations. Try again tomorrow, or ask another admin."],
  invite_in_progress: [409, "A link is already being sent to this person, so it wasn't sent twice. Wait a moment."],
  person_inactive: [409, "No link was sent, because this person is deactivated. Reactivate them first."],
  already_joined: [409, "No link was sent, because this person has already set their password."],
  own_account: [403, "Nothing was changed, because you can't change your own role or deactivate yourself. Ask another admin."],
  demo_protected: [403, "Nothing was changed, because this is one of the three demo accounts. They stay as they are so the demo keeps working."],
  demo_only: [403, "Nothing was changed, because demo accounts can only manage other demo accounts."],
  last_admin: [409, "Nothing was changed, because this is the last active admin. Add another admin first."],
  still_active: [409, "Nothing was moved, because this person is still an active salesperson. Deactivate them first."],
  new_owner_unavailable: [409, "Nothing was moved, because the new owner must be an active salesperson who has set their password."],
  nothing_to_move: [409, "There was nothing to move. This person has no open proposals any more."],
};

/** Turns a refusal from a Team database function into a message for the screen. */
export function throwIfRefused<T extends object>(result: T | { error: string }): asserts result is T {
  if (!("error" in result) || typeof result.error !== "string") return;
  const [status, message] = REFUSALS[result.error] ?? [500, "The database refused this change, so nothing was saved."];
  throw new RouteError(status, result.error, message, false, `Refused: ${result.error}`);
}
