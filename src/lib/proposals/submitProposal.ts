import "server-only";
import { RouteError } from "@/lib/api/RouteError";
import { loadReview } from "@/lib/approvals/loadReview";
import { explainFailure, technicalDetail } from "@/lib/errors/explainFailure";
import { sendNotices } from "@/lib/notices/sendNotices";
import { findUnprintable } from "@/lib/pdf/coverage";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { Proposal } from "@/types/proposal";
import { countIssues } from "./countIssues";
import { findGaps } from "./findGaps";
import { throwIfRefused } from "./refusals";

/** The server's own check. The button being disabled is only a convenience. */
function refuseIfNotReady({ details, sections, status }: Proposal) {
  if (sections.length === 0) {
    throw new RouteError(422, "no_draft", "This can't be submitted yet, because it has no draft. Generate it first.");
  }
  const gaps = findGaps(details).map(({ label }) => label.toLowerCase());
  if (gaps.length > 0) {
    throw new RouteError(422, "gaps", `This can't be submitted yet, because details are missing: ${gaps.join(", ")}. Fill them in first.`);
  }
  const { checks } = countIssues(details, sections);
  if (checks > 0) {
    throw new RouteError(422, "unchecked_facts", `This can't be submitted yet, because ${checks === 1 ? "1 fact is" : `${checks} facts are`} still marked “Check this”.`);
  }
  if (status === "rejected") {
    throw new RouteError(422, "change_first", "Make the changes your manager asked for first, then submit it again.");
  }
  const unprintable = findUnprintable([...Object.values({ ...details, supporting_material: "" }), ...sections.map(({ body }) => body)].join(" "));
  if (unprintable.length > 0) {
    throw new RouteError(422, "unprintable", `This can't be submitted yet, because the PDF can't show these characters: ${unprintable.join(" ")}. Remove them from the text first.`);
  }
}

/** Freezes a copy for the manager and emails every active manager. It stays submitted if an email fails. */
export async function submitProposal(actorId: string, proposal: Proposal, version: number) {
  if (["draft", "needs_input", "rejected"].includes(proposal.status)) refuseIfNotReady(proposal);
  const result = await callDatabase<{ review_id: string } | { error: string }>("submit_proposal", {
    p_actor: actorId,
    p_proposal: proposal.id,
    p_version: version,
  });
  throwIfRefused(result);

  try {
    await notifyManagers(actorId, result.review_id);
  } catch (error) {
    const message = `This is submitted, but we can't confirm that a manager was emailed because ${explainFailure(error)}. Reload the page to check.`;
    throw new RouteError(500, "submitted_not_notified", message, false, technicalDetail(error));
  }
}

export async function notifyManagers(actorId: string, reviewId: string) {
  const review = await loadReview(reviewId, actorId);
  if (!review) throw new Error("The submission wasn't found.");
  await sendNotices(actorId, "manager_notice", review);
}
