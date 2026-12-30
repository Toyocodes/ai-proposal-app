"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { approvalsKey } from "@/hooks/approvals/useApprovals";
import { reviewKey } from "@/hooks/approvals/useReview";
import { ApiError } from "@/lib/api/apiFetch";
import type { Review } from "@/types/review";

/** Shared by everything a manager does to a submission: one at a time, then show what is really stored. */
export function useReviewAction<Input>(id: string, send: (input: Input) => Promise<Review>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: send,
    scope: { id: `review-${id}` },
    onSuccess: (review) => {
      queryClient.setQueryData(reviewKey(id), review);
      return queryClient.invalidateQueries({ queryKey: approvalsKey });
    },
    onError: (error) => {
      // The submission changed under us, or the decision was saved but not the email. Show what is true now.
      const isStale = error instanceof ApiError && (error.status === 409 || error.code === "decided_not_notified");
      if (isStale) return queryClient.invalidateQueries({ queryKey: reviewKey(id) });
    },
  });
}
