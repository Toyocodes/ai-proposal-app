import "server-only";
import { z } from "zod";
import { DatabaseError } from "@/lib/errors/DatabaseError";
import { loadActivity } from "@/lib/proposals/loadActivity";
import { callDatabase } from "@/lib/supabase/callDatabase";
import { createSessionClient } from "@/lib/supabase/sessionClient";
import type { Review, ReviewLists } from "@/types/review";
import { toReviewStatus } from "./reviewStatus";

/** For the manager's list. The database checks that this person is an active manager. */
export const loadReviews = (actorId: string) => callDatabase<ReviewLists>("list_reviews", { p_actor: actorId });

/** One submission, or null if it doesn't exist or this person may not see it. */
export async function loadReview(id: string, readerId: string): Promise<Review | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createSessionClient();
  const { data: row, error } = await supabase
    .from("proposal_reviews")
    .select("id, proposal_id, snapshot, submitted_by, submitted_by_name, submitted_at, decision, decided_at, decided_by_name, comment, share_token, voided_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new DatabaseError("Reading the submission failed", error);
  if (!row) return null;

  const [proposal, latest, emails, activity] = await Promise.all([
    supabase.from("proposals").select("created_by, owner_id").eq("id", row.proposal_id).maybeSingle(),
    supabase.from("proposal_reviews").select("id").eq("proposal_id", row.proposal_id).order("submitted_at", { ascending: false }).limit(1),
    supabase.from("email_sends").select("review_id, kind, recipient_id, to_name, state, error_detail, created_at, updated_at").eq("review_id", id).order("created_at", { ascending: true }),
    loadActivity(supabase, row.proposal_id),
  ]);
  const failed = proposal.error ?? latest.error ?? emails.error;
  if (failed) throw new DatabaseError("Reading the submission failed", failed);
  if (!proposal.data) return null;
  // Managers may read their colleagues' profiles. A salesperson is only ever the owner.
  const owner = await supabase.from("profiles").select("role, is_active").eq("id", proposal.data.owner_id).maybeSingle();
  if (owner.error) throw new DatabaseError("Reading the salesperson's profile failed", owner.error);

  const newest = latest.data?.[0]?.id;
  return {
    ...toReviewStatus(row, emails.data ?? []),
    proposalId: row.proposal_id,
    snapshot: row.snapshot,
    isCancelled: row.voided_at !== null,
    newerReviewId: newest && newest !== id ? newest : null,
    isOwn: [proposal.data.created_by, proposal.data.owner_id, row.submitted_by].includes(readerId),
    needsNewOwner: !(owner.data?.is_active && owner.data.role === "salesperson"),
    activity,
  };
}
