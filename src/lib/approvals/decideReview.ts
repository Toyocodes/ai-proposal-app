import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { RouteError } from "@/lib/api/RouteError";
import { explainFailure, technicalDetail } from "@/lib/errors/explainFailure";
import { firstName } from "@/lib/format/names";
import { sendNotices } from "@/lib/notices/sendNotices";
import { findGaps } from "@/lib/proposals/findGaps";
import { throwIfRefused } from "@/lib/proposals/refusals";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { Review } from "@/types/review";
import { loadReview } from "./loadReview";

export const decisionSchema = z.object({
  decision: z.enum(["approved", "rejected"], "Choose Approve or Reject."),
  comment: z.string("Type your comment.").trim().max(5000, "Keep the comment under 5,000 characters.").default(""),
});

/** Saves the decision, then emails the salesperson. The decision stands even if that email fails. */
export async function decideReview(actorId: string, review: Review, { decision, comment }: z.infer<typeof decisionSchema>) {
  const salesperson = firstName(review.submittedByName);
  if (decision === "rejected" && !comment) {
    throw new RouteError(400, "comment_needed", `Add a comment so ${salesperson} knows what to change.`);
  }
  // The same check the salesperson's screen uses, in case a gap ever slipped through.
  if (decision === "approved" && findGaps(review.snapshot.details).length > 0) {
    throw new RouteError(422, "gaps", `This can't be approved because details are missing. Reject it so ${salesperson} can fill them in.`);
  }

  const result = await callDatabase<object>("decide_review", {
    p_actor: actorId,
    p_review: review.id,
    p_decision: decision,
    p_comment: comment,
    // 32 random bytes: far too many possibilities for anyone to guess a client's link.
    p_token: decision === "approved" ? randomBytes(32).toString("base64url") : null,
  });
  throwIfRefused(result);

  try {
    const decided = await loadReview(review.id, actorId);
    if (!decided) throw new Error("The submission wasn't found after saving the decision.");
    if (decided.needsNewOwner) await reportNoOwner(actorId, decided);
    else await sendNotices(actorId, "decision_notice", decided);
  } catch (error) {
    const saved = decision === "approved" ? "Your approval is saved" : "Your comment is saved";
    const message = `${saved}, but we can't confirm that ${salesperson} was emailed because ${explainFailure(error)}. Reload the page to check.`;
    throw new RouteError(500, "decided_not_notified", message, false, technicalDetail(error));
  }
}

/** There's nobody to email, so it goes in the activity instead. Moving the proposal clears it. */
const reportNoOwner = (actorId: string, { proposalId, submittedByName }: Review) =>
  callDatabase("report_problem", {
    p_actor: actorId,
    p_proposal: proposalId,
    p_code: "no_owner",
    p_message: `Nobody was emailed about the decision, because ${submittedByName} no longer works on this proposal`,
    p_detail: "The owner's account is deactivated or has another role.",
  });
