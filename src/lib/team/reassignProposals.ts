import "server-only";
import { explainFailure } from "@/lib/errors/explainFailure";
import { firstName } from "@/lib/format/names";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { TeamNotice } from "@/types/team";
import type { CurrentUser } from "@/types/user";
import { logTeamFailure } from "./logTeamFailure";
import { throwIfRefused } from "./refusals";

/** Every proposal moves, or none does. */
export async function reassignProposals(actor: CurrentUser, fromId: string, toId: string): Promise<TeamNotice> {
  const result = await callDatabase<{ moved: number; name: string } | { error: string }>("reassign_proposals", {
    p_actor: actor.id,
    p_from: fromId,
    p_to: toId,
  }).catch(async (error) => {
    await logTeamFailure({ actorId: actor.id, personId: fromId, event: "reassign_failed", message: `Proposals weren't moved because ${explainFailure(error)}.`, error });
    throw error;
  });
  throwIfRefused(result);
  const { moved, name } = result;
  const text = `${moved} ${moved === 1 ? "proposal" : "proposals"} moved to ${name}. Let ${firstName(name)} know: we don't email them about this.`;
  return { tone: "ok", text, personId: fromId };
}
