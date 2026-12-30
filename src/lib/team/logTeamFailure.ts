import "server-only";
import { technicalDetail } from "@/lib/errors/explainFailure";
import { callDatabase } from "@/lib/supabase/callDatabase";

type Failure = { actorId: string | null; personId?: string; event: string; message: string; error: unknown };

/** Puts a failure in the Team activity. If even that fails, the server log still has both errors. */
export async function logTeamFailure({ actorId, personId, event, message, error }: Failure): Promise<void> {
  const detail = technicalDetail(error);
  console.error(`[team] ${message} ${detail}`);
  await callDatabase("log_team_failure", {
    p_actor: actorId,
    p_subject: personId ?? null,
    p_event: event,
    p_message: message,
    p_detail: detail,
  }).catch((cause) => console.error("[team] the failure couldn't be logged either", cause));
}
