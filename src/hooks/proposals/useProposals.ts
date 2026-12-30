"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";
import { checkEvery } from "@/lib/api/checkEvery";
import type { ProposalSummary } from "@/types/proposal";

/** Checks by itself while any proposal is with a manager, being written or being sent. */
export function useProposals() {
  return useQuery({
    queryKey: ["proposals"],
    queryFn: () => apiJson<ProposalSummary[]>("/api/proposals"),
    staleTime: 5_000,
    refetchInterval: checkEvery(10, (proposals) => proposals.some(({ isLive }) => isLive)),
    refetchOnWindowFocus: "always",
  });
}
