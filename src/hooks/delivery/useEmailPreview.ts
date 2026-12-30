"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";
import type { EmailPreview } from "@/types/proposal";

/** An approved copy never changes, so its email is fetched once. */
export function useEmailPreview(id: string, reviewId: string) {
  return useQuery({
    queryKey: ["email-preview", id, reviewId],
    queryFn: () => apiJson<EmailPreview>(`/api/proposals/${id}/email-preview`),
    staleTime: Infinity,
  });
}
