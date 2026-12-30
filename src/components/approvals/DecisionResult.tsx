"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { DownloadPdfButton } from "@/components/ui/DownloadPdfButton";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { TechnicalDetails } from "@/components/ui/TechnicalDetails";
import { useResendDecision } from "@/hooks/approvals/useResendDecision";
import { formatMoment } from "@/lib/format/dates";
import { firstName } from "@/lib/format/names";
import { describeNotices } from "@/lib/notices/describeNotices";
import type { Review } from "@/types/review";

/** What was decided, and whether the salesperson was told. */
export function DecisionResult({ review }: { review: Review }) {
  const resend = useResendDecision(review.id);
  const isApproved = review.decision === "approved";
  const { allTold, sentence, detail } = describeNotices(review.decisionNotices, "salesperson");
  const salesperson = firstName(review.submittedByName);
  return (
    <>
      <Alert tone={isApproved ? "ok" : "warn"}>
        {isApproved ? "Approved" : `Sent back to ${salesperson}`} by {review.decidedByName}: {formatMoment(review.decidedAt!)}.
        {review.comment && ` “${review.comment}”`}
      </Alert>
      {review.needsNewOwner ? (
        <Alert tone="warn">
          Your decision is saved, but {salesperson} can&apos;t work on this any more, so nobody was emailed. Ask an admin to choose
          a new owner on the Team page.
        </Alert>
      ) : allTold ? (
        <p className="text-sm text-muted">{sentence}</p>
      ) : (
        <>
          <Alert tone="bad">
            {sentence} Your decision is saved, and {salesperson} can see it in the app.
          </Alert>
          <Button variant="outline" icon="refresh" busy={resend.isPending} busyLabel="Emailing…" onClick={() => resend.mutate()}>
            Email again
          </Button>
          {detail && <TechnicalDetails>{detail}</TechnicalDetails>}
        </>
      )}
      <ErrorNotice error={resend.error} />
      {isApproved && <DownloadPdfButton path={`/api/proposals/${review.proposalId}/pdf`} />}
    </>
  );
}
