"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { TextAreaField } from "@/components/ui/Field";
import { useDecideReview } from "@/hooks/approvals/useDecideReview";
import { firstName } from "@/lib/format/names";
import type { Review } from "@/types/review";

export function DecisionForm({ review }: { review: Review }) {
  const [comment, setComment] = useState("");
  const [needsComment, setNeedsComment] = useState(false);
  const decide = useDecideReview(review.id);
  const salesperson = firstName(review.submittedByName);
  const deciding = decide.isPending ? decide.variables.decision : null;

  function reject() {
    if (comment.trim()) return decide.mutate({ decision: "rejected", comment });
    setNeedsComment(true);
    document.getElementById("comment")?.focus();
  }

  return (
    <>
      <TextAreaField
        id="comment"
        label={`Comment for ${salesperson}`}
        placeholder="e.g. Please confirm the timeline with the delivery team"
        hint="Needed only if you ask for changes."
        error={needsComment ? `Add a comment so ${salesperson} knows what to change.` : undefined}
        rows={3}
        maxLength={5000}
        value={comment}
        disabled={decide.isPending}
        onChange={(event) => {
          setComment(event.target.value);
          setNeedsComment(false);
        }}
      />
      <Button
        size="large"
        icon="check"
        disabled={decide.isPending}
        busy={deciding === "approved"}
        busyLabel="Approving…"
        onClick={() => decide.mutate({ decision: "approved", comment })}
      >
        Approve
      </Button>
      <Button variant="dangerOutline" disabled={decide.isPending} busy={deciding === "rejected"} busyLabel="Sending back…" onClick={reject}>
        Reject with comment
      </Button>
      <ErrorNotice error={decide.error} />
      <p className="text-sm leading-normal text-muted">
        {salesperson} is emailed either way. If the proposal is edited after you approve it, it comes back to you.
      </p>
    </>
  );
}
