"use client";

import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { PageHeader } from "@/components/ui/PageHeader";
import { TwoColumns } from "@/components/ui/TwoColumns";
import { useSendProposal } from "@/hooks/delivery/useSendProposal";
import { formatMoment } from "@/lib/format/dates";
import type { Proposal } from "@/types/proposal";
import type { ReviewStatus } from "@/types/review";
import { DraftDocument } from "../editor/DraftDocument";
import { ActivityList } from "../shared/ActivityList";
import { ApprovedPanel } from "./ApprovedPanel";
import { EmailPreviewCard } from "./EmailPreviewCard";
import { ProgressBar } from "./ProgressBar";
import { SendProblem } from "./SendProblem";

type ApprovedScreenProps = { proposal: Proposal; review: ReviewStatus; error: Error | null };

/** Everything after a manager's approval: the email, sending it, and what happened. */
export function ApprovedScreen({ proposal, review, error }: ApprovedScreenProps) {
  const send = useSendProposal(proposal.id);
  const company = proposal.details.company_name;
  const approved = `${review.decidedByName} approved it: ${formatMoment(review.decidedAt!)}.`;
  return (
    <>
      <PageHeader
        title={proposal.status === "sent" ? `Sent to ${company}` : `${company} is approved`}
        description={review.comment ? `${approved} “${review.comment}”` : approved}
      />
      <ErrorNotice error={error} />
      <ProgressBar proposal={proposal} />
      <SendProblem proposal={proposal} send={send} />
      <TwoColumns
        sideFirst
        side={
          <>
            <ApprovedPanel proposal={proposal} review={review} send={send} />
            <ActivityList activity={proposal.activity} />
          </>
        }
      >
        <EmailPreviewCard proposal={proposal} reviewId={review.id} />
        <DraftDocument proposal={proposal} details={proposal.details} />
      </TwoColumns>
    </>
  );
}
