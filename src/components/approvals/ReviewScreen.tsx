"use client";

import { ActivityList } from "@/components/proposals/shared/ActivityList";
import { BackLink } from "@/components/ui/BackLink";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { PageHeader } from "@/components/ui/PageHeader";
import { TwoColumns } from "@/components/ui/TwoColumns";
import { useReview } from "@/hooks/approvals/useReview";
import type { Review } from "@/types/review";
import { DecisionPanel } from "./DecisionPanel";
import { FullProposal } from "./FullProposal";
import { ReviewSummaryCard } from "./ReviewSummaryCard";

export function ReviewScreen({ initial }: { initial: Review }) {
  const { data: review, error } = useReview(initial);
  return (
    <>
      <BackLink href="/approvals">Approvals</BackLink>
      <PageHeader title="Review this proposal" description="Nothing goes to a client until you approve it." />
      <ErrorNotice error={error} />
      <TwoColumns
        side={
          <>
            <DecisionPanel review={review} />
            <ActivityList activity={review.activity} />
          </>
        }
      >
        <ReviewSummaryCard review={review} />
        <FullProposal review={review} />
      </TwoColumns>
    </>
  );
}
