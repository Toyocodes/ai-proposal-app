import "server-only";
import { z } from "zod";
import { RouteError } from "@/lib/api/RouteError";
import { DatabaseError } from "@/lib/errors/DatabaseError";
import { explainFailure, technicalDetail } from "@/lib/errors/explainFailure";
import { createSessionClient } from "@/lib/supabase/sessionClient";
import { SECTION_KEYS, type Proposal, type ProposalSummary } from "@/types/proposal";

const BUSY_LIMIT_MS = 5 * 60 * 1000;
const ACTIVITY_SHOWN = 50;
const DETAIL_COLUMNS =
  "client_name, client_email, company_name, date_of_call, client_needs_summary, project_scope, goals_and_objectives, recommended_services, proposed_timeline, estimated_pricing, supporting_material";

/** The lock expires, so a crash can't leave a proposal "writing" forever. Matches start_draft. */
const isBusy = (since: string | null) => since !== null && Date.now() - Date.parse(since) < BUSY_LIMIT_MS;

/** The database's security rules decide which rows this person can see. */
export async function loadProposals(): Promise<ProposalSummary[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("proposals")
    .select("id, status, company_name, client_name, busy_since, last_problem, updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw new DatabaseError("Reading the proposals failed", error);

  return data.map((row) => ({
    id: row.id,
    status: row.status,
    companyName: row.company_name,
    clientName: row.client_name,
    isWriting: isBusy(row.busy_since),
    hasProblem: row.last_problem !== null,
    updatedAt: row.updated_at,
  }));
}

/** Returns null if it doesn't exist or this person may not see it. Both look the same on purpose. */
export async function loadProposal(id: string): Promise<Proposal | null> {
  if (!z.uuid().safeParse(id).success) return null;

  const supabase = await createSessionClient();
  const [proposal, sections, activity] = await Promise.all([
    supabase
      .from("proposals")
      .select(`id, status, content_version, salesperson_name, claude_notes, busy_since, last_problem, updated_at, ${DETAIL_COLUMNS}`)
      .eq("id", id)
      .maybeSingle(),
    supabase.from("proposal_sections").select("key, body, checks").eq("proposal_id", id),
    supabase
      .from("activity_log")
      .select("id, message, actor_name, level, error_detail, created_at")
      .eq("proposal_id", id)
      .order("id", { ascending: false })
      .limit(ACTIVITY_SHOWN),
  ]);
  const error = proposal.error ?? sections.error ?? activity.error;
  if (error) throw new DatabaseError("Reading the proposal failed", error);
  if (!proposal.data) return null;

  const {
    id: foundId,
    status,
    content_version,
    salesperson_name,
    claude_notes,
    busy_since,
    last_problem,
    updated_at,
    ...details
  } = proposal.data;
  return {
    id: foundId,
    version: content_version,
    status,
    salespersonName: salesperson_name,
    details,
    sections: SECTION_KEYS.flatMap((key) => sections.data?.find((section) => section.key === key) ?? []),
    claudeNotes: claude_notes,
    activity: (activity.data ?? []).map((row) => ({
      id: row.id,
      message: row.message,
      actorName: row.actor_name,
      level: row.level,
      detail: row.error_detail,
      at: row.created_at,
    })),
    isWriting: isBusy(busy_since),
    problem: last_problem,
    updatedAt: updated_at,
  };
}

/** Reads a proposal back after a change was saved, so the screen shows what is really stored. */
export async function loadSaved(id: string): Promise<Proposal> {
  try {
    const proposal = await loadProposal(id);
    if (proposal) return proposal;
    throw new Error("The proposal wasn't found after saving.");
  } catch (error) {
    console.error(`[proposals] ${id} was saved but couldn't be read back`, error);
    throw new RouteError(
      500,
      "saved_not_loaded",
      `This was saved, but we couldn't show the result because ${explainFailure(error)}. Reload the page to see it.`,
      false,
      technicalDetail(error),
    );
  }
}
