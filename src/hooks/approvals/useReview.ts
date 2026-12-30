"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";
import type { Review } from "@/types/review";

export const reviewKey = (id: string) => ["review", id];

/** Starts with what the server already loaded, and refreshes when the manager comes back to the page. */
export function useReview(initial: Review) {
  return useQuery({
    queryKey: reviewKey(initial.id),
    queryFn: () => apiJson<Review>(`/api/approvals/${initial.id}`),
    initialData: initial,
    staleTime: 60_000,
    refetchOnWindowFocus: "always",
  });
}
