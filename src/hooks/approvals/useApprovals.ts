"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";
import type { ReviewLists } from "@/types/review";

export const approvalsKey = ["approvals"];

/** Checks again every minute, so a new submission appears without reloading. */
export function useApprovals(enabled = true) {
  return useQuery({
    queryKey: approvalsKey,
    queryFn: () => apiJson<ReviewLists>("/api/approvals"),
    refetchInterval: 60_000,
    enabled,
  });
}
