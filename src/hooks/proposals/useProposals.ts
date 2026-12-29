"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";
import type { ProposalSummary } from "@/types/proposal";

export function useProposals() {
  return useQuery({
    queryKey: ["proposals"],
    queryFn: () => apiJson<ProposalSummary[]>("/api/proposals"),
  });
}
