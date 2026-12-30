import "server-only";
import { settledState, toReviewStatus, type EmailRow, type ReviewRow } from "@/lib/approvals/reviewStatus";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { ProposalStatus, ProposalSummary } from "@/types/proposal";
import { findGaps, type GapDetails } from "./findGaps";
import { CLIENT_EMAIL_LIMIT_MS, isBusy } from "./loadProposals";
import { summarize } from "./summarize";

type Row = GapDetails & {
  id: string;
  status: ProposalStatus;
  company_name: string;
  client_name: string;
  busy_since: string | null;
  problem: string | null;
  updated_at: string;
  sections: number;
  checks: number;
  review: ReviewRow | null;
  emails: EmailRow[];
};

/** The salesperson's own proposals, newest first, each with its status and next step in plain words. */
export async function listProposals(actorId: string): Promise<ProposalSummary[]> {
  const rows = await callDatabase<Row[]>("list_proposals", { p_actor: actorId });
  return rows.map((row) => {
    const lastEmail = row.emails.findLast(({ kind }) => kind === "client");
    const clientEmail = lastEmail ? settledState(lastEmail, CLIENT_EMAIL_LIMIT_MS) : null;
    const isWriting = isBusy(row.busy_since);
    return {
      id: row.id,
      companyName: row.company_name,
      clientName: row.client_name,
      updatedAt: row.updated_at,
      isLive: row.status === "pending_approval" || isWriting || clientEmail === "sending",
      ...summarize({
        company: row.company_name,
        status: row.status,
        isWriting,
        hasDraft: row.sections > 0,
        problem: row.problem,
        gaps: findGaps(row).length,
        checks: row.checks,
        review: row.review && toReviewStatus(row.review, row.emails),
        clientEmail,
      }),
    };
  });
}
