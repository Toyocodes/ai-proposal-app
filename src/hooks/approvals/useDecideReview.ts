"use client";

import { useReviewAction } from "@/hooks/approvals/useReviewAction";
import { postJson } from "@/lib/api/sendJson";

type Decision = { decision: "approved" | "rejected"; comment: string };

export const useDecideReview = (id: string) =>
  useReviewAction<Decision>(id, (decision) => postJson(`/api/approvals/${id}/decision`, decision));
