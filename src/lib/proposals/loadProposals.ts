import "server-only";
import { z } from "zod";
import { RouteError } from "@/lib/api/RouteError";
import { settledState, toReviewStatus } from "@/lib/approvals/reviewStatus";
import { DatabaseError } from "@/lib/errors/DatabaseError";
import { explainFailure, technicalDetail } from "@/lib/errors/explainFailure";
import { createSessionClient } from "@/lib/supabase/sessionClient";
import { SECTION_KEYS, type Proposal } from "@/types/proposal";
import { tidyNotes } from "./claudeNotes";
import { loadActivity } from "./loadActivity";

const BUSY_LIMIT_MS = 5 * 60 * 1000;
/** Longer than any send can take, so an email isn't called unconfirmed while it is still going. */
export const CLIENT_EMAIL_LIMIT_MS = 3 * 60 * 1000;
const DETAIL_COLUMNS =
  "client_name, client_email, company_name, date_of_call, client_needs_summary, project_scope, goals_and_objectives, recommended_services, proposed_timeline, estimated_pricing, supporting_material";

/** The lock expires, so a crash can't leave a proposal "writing" forever. Matches start_draft. */
export const isBusy = (since: string | null) => since !== null && Date.now() - Date.parse(since) < BUSY_LIMIT_MS;


/** Returns null if it doesn't exist or this person may not see it. Both look the same on purpose. */
export async function loadProposal(id: string): Promise<Proposal | null> {
  if (!z.uuid().safeParse(id).success) return null;

  const supabase = await createSessionClient();
  const [proposal, sections, reviews, emails, drafted, activity] = await Promise.all([
    supabase
      .from("proposals")
      .select(`id, status, content_version, salesperson_name, claude_notes, busy_since, last_problem, updated_at, ${DETAIL_COLUMNS}`)
      .eq("id", id)
      .maybeSingle(),
    supabase.from("proposal_sections").select("key, body, checks").eq("proposal_id", id),
    supabase
      .from("proposal_reviews")
      .select("id, submitted_at, submitted_by_name, decision, decided_at, decided_by_name, comment, share_token, voided_at")
      .eq("proposal_id", id)
      .order("submitted_at", { ascending: false })
      .limit(1),
    supabase
      .from("email_sends")
      .select("id, review_id, kind, recipient_id, to_email, to_name, state, error_detail, created_at, updated_at")
      .eq("proposal_id", id)
      .order("created_at", { ascending: true }),
    supabase.from("activity_log").select("created_at").eq("proposal_id", id).eq("event", "drafted").limit(1),
    loadActivity(supabase, id),
  ]);
  const error = proposal.error ?? sections.error ?? reviews.error ?? emails.error ?? drafted.error;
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
  const [review] = reviews.data ?? [];
  const clientEmail = emails.data?.findLast(({ kind }) => kind === "client");
  return {
    id: foundId,
    version: content_version,
    status,
    salespersonName: salesperson_name,
    details,
    sections: SECTION_KEYS.flatMap((key) => sections.data?.find((section) => section.key === key) ?? []),
    claudeNotes: tidyNotes(claude_notes),
    activity,
    isWriting: isBusy(busy_since),
    problem: last_problem,
    canDelete: ["draft", "needs_input"].includes(status) && !review && !isBusy(busy_since),
    review: review && !review.voided_at ? toReviewStatus(review, emails.data ?? []) : null,
    clientEmail: clientEmail
      ? {
          id: clientEmail.id,
          state: settledState(clientEmail, CLIENT_EMAIL_LIMIT_MS),
          noAnswer: clientEmail.state === "unknown",
          to: clientEmail.to_email,
          at: clientEmail.updated_at,
          detail: clientEmail.error_detail,
        }
      : null,
    draftedAt: drafted.data?.[0]?.created_at ?? null,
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
