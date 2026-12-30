import "server-only";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { TeamNotice } from "@/types/team";
import type { CurrentUser, Role } from "@/types/user";
import { explainFailure } from "@/lib/errors/explainFailure";
import { logTeamFailure } from "./logTeamFailure";
import { throwIfRefused } from "./refusals";

type Change = { role: Role } | { isActive: boolean };

/** The database checks every rule, makes the change and logs it, all together or not at all. */
export async function updatePerson(actor: CurrentUser, personId: string, change: Change): Promise<TeamNotice> {
  const result = await callDatabase<object>("update_person", {
    p_actor: actor.id,
    p_person: personId,
    p_role: "role" in change ? change.role : null,
    p_active: "isActive" in change ? change.isActive : null,
  }).catch(async (error) => {
    await logTeamFailure({ actorId: actor.id, personId, event: "change_failed", message: `A person wasn't changed because ${explainFailure(error)}.`, error });
    throw error;
  });
  throwIfRefused(result);
  if ("role" in change) return { tone: "ok", text: "Role changed. It takes effect straight away.", personId };
  return change.isActive
    ? { tone: "ok", text: "Reactivated. They can use the app again.", personId }
    : { tone: "ok", text: "Deactivated. They can't use the app any more. Their proposals and history are kept.", personId };
}
