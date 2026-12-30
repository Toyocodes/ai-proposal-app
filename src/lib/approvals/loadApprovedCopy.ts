import "server-only";
import { z } from "zod";
import { DatabaseError } from "@/lib/errors/DatabaseError";
import { createSessionClient } from "@/lib/supabase/sessionClient";
import type { SharedProposal } from "@/types/shared";

export type ApprovedCopy = SharedProposal & { reviewId: string; token: string };

/** The approved copy of a proposal this person may see, or null if there is no current approval. */
export async function loadApprovedCopy(proposalId: string): Promise<ApprovedCopy | null> {
  if (!z.uuid().safeParse(proposalId).success) return null;
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("proposal_reviews")
    .select("id, snapshot, decision, decided_at, voided_at, share_token")
    .eq("proposal_id", proposalId)
    .order("submitted_at", { ascending: false })
    .limit(1);
  if (error) throw new DatabaseError("Reading the approved copy failed", error);
  const [latest] = data;
  if (!latest || latest.decision !== "approved" || latest.voided_at) return null;
  return { reviewId: latest.id, token: latest.share_token, snapshot: latest.snapshot, approvedAt: latest.decided_at };
}
