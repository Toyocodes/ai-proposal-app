"use client";

import Link from "next/link";
import { firstName } from "@/lib/format/names";
import type { Review } from "@/types/review";
import { DecisionForm } from "./DecisionForm";
import { DecisionResult } from "./DecisionResult";

export function DecisionPanel({ review }: { review: Review }) {
  const salesperson = firstName(review.submittedByName);
  return (
    <section
      aria-labelledby="your-decision"
      className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-surface p-6 shadow-[0_1px_2px_rgba(16,36,27,0.05),0_12px_32px_rgba(16,36,27,0.06)]"
    >
      <h2 id="your-decision" className="font-heading text-[22px] font-bold tracking-[-0.01em]">
        {review.decision ? "Decision" : "Your decision"}
      </h2>
      {review.isCancelled ? (
        <p role="status" className="text-[15px] leading-normal">
          {salesperson} took this back to edit it, so there is nothing to decide here.{" "}
          {review.newerReviewId ? (
            <Link href={`/approvals/${review.newerReviewId}`} className="font-semibold">
              Open the new version
            </Link>
          ) : (
            "You'll be emailed when it's submitted again."
          )}
        </p>
      ) : review.decision ? (
        <DecisionResult review={review} />
      ) : review.isOwn ? (
        <p className="text-[15px] leading-normal">You can&apos;t approve a proposal you wrote yourself. Another manager has to decide.</p>
      ) : (
        <DecisionForm review={review} />
      )}
    </section>
  );
}
