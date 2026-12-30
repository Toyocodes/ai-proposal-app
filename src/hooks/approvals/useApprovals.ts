"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";
import { checkEvery } from "@/lib/api/checkEvery";
import type { ReviewLists } from "@/types/review";

export const approvalsKey = ["approvals"];

/**
 * New submissions appear without reloading. The sidebar is on every manager page, so it does the
 * checking ("live") and the Approvals page shares its answer. If both did, they'd ask twice.
 */
export function useApprovals({ live = false } = {}) {
  return useQuery({
    queryKey: approvalsKey,
    queryFn: () => apiJson<ReviewLists>("/api/approvals"),
    refetchInterval: live && checkEvery(10, () => true),
    refetchOnWindowFocus: "always",
  });
}
