"use client";

import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { PageHeader } from "@/components/ui/PageHeader";
import { TwoColumns } from "@/components/ui/TwoColumns";
import { useSendProposal } from "@/hooks/delivery/useSendProposal";
import { ApiError } from "@/lib/api/apiFetch";
import { readNotRecorded, type NotRecorded } from "@/lib/client-email/notRecorded";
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

/** Set when the email's result couldn't be saved, until the email is settled. */
function findNotRecorded({ clientEmail, problem }: Proposal, error: Error | null): NotRecorded | null {
  if (clientEmail?.state === "sent" || clientEmail?.state === "failed") return null;
  return readNotRecorded(problem?.code) ?? readNotRecorded(error instanceof ApiError ? error.code : null);
}

/** Everything after a manager's approval: the email, sending it, and what happened. */
export function ApprovedScreen({ proposal, review, error }: ApprovedScreenProps) {
  const send = useSendProposal(proposal.id);
  const notRecorded = findNotRecorded(proposal, send.error);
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
      <SendProblem proposal={proposal} send={send} notRecorded={notRecorded} />
      <TwoColumns
        sideFirst
        side={
          <>
            <ApprovedPanel proposal={proposal} review={review} send={send} notRecorded={notRecorded} />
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
