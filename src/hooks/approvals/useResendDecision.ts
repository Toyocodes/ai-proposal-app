"use client";

import { useReviewAction } from "@/hooks/approvals/useReviewAction";
import { postJson } from "@/lib/api/sendJson";

/** "Email again", if the salesperson wasn't told about the decision. */
export const useResendDecision = (id: string) =>
  useReviewAction<void>(id, () => postJson(`/api/approvals/${id}/notify`, {}));
