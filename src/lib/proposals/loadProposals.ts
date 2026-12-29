import "server-only";
import { z } from "zod";
import { createSessionClient } from "@/lib/supabase/sessionClient";
import { SECTION_KEYS, type Proposal, type ProposalSummary } from "@/types/proposal";

const BUSY_LIMIT_MS = 5 * 60 * 1000;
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
  if (error) throw new Error(`Couldn't read the proposals: ${error.message}`);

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
  const [proposal, sections] = await Promise.all([
    supabase
      .from("proposals")
      .select(`id, status, salesperson_name, claude_notes, busy_since, last_problem, updated_at, ${DETAIL_COLUMNS}`)
      .eq("id", id)
      .maybeSingle(),
    supabase.from("proposal_sections").select("key, body, checks").eq("proposal_id", id),
  ]);
  const error = proposal.error ?? sections.error;
  if (error) throw new Error(`Couldn't read the proposal: ${error.message}`);
  if (!proposal.data) return null;

  const { id: foundId, status, salesperson_name, claude_notes, busy_since, last_problem, updated_at, ...details } =
    proposal.data;
  return {
    id: foundId,
    status,
    salespersonName: salesperson_name,
    details,
    sections: SECTION_KEYS.flatMap((key) => sections.data?.find((section) => section.key === key) ?? []),
    claudeNotes: claude_notes,
    isWriting: isBusy(busy_since),
    problem: last_problem,
    updatedAt: updated_at,
  };
}
