import "server-only";
import { appLink } from "@/lib/email/appLink";
import type { EmailContent } from "@/lib/email/content";
import { firstName } from "@/lib/format/names";
import type { Review } from "@/types/review";

/** Tells a manager that a proposal is waiting. */
export function managerNotice(name: string, { id, snapshot, submittedByName }: Review): EmailContent {
  const { company_name, estimated_pricing, proposed_timeline } = snapshot.details;
  return {
    subject: `Proposal to approve: ${company_name}`,
    lines: [
      `Hi ${firstName(name)},`,
      `${submittedByName} has submitted a proposal for ${company_name} and needs your decision.`,
      `Price: ${estimated_pricing}\nTimeline: ${proposed_timeline}`,
      { before: "Read it, then approve it or ask for changes:", link: "Open the proposal", url: appLink(`/approvals/${id}`) },
      "Nothing goes to the client until you approve it.",
      "Koya Proposals",
    ],
  };
}

/** Tells the salesperson what the manager decided. */
export function decisionNotice(name: string, review: Review): EmailContent {
  const { company_name } = review.snapshot.details;
  const isApproved = review.decision === "approved";
  const comment = review.comment ? [`${firstName(review.decidedByName ?? "")} wrote: “${review.comment}”`] : [];
  return {
    subject: isApproved ? `Approved: ${company_name}` : `Changes needed: ${company_name}`,
    lines: [
      `Hi ${firstName(name)},`,
      isApproved
        ? `${review.decidedByName} approved your proposal for ${company_name}. You can send it to the client now.`
        : `${review.decidedByName} asked for changes to your proposal for ${company_name}.`,
      ...comment,
      { before: isApproved ? "Send it from here:" : "Edit it here:", link: "Open the proposal", url: appLink(`/proposals/${review.proposalId}`) },
      "Koya Proposals",
    ],
  };
}
