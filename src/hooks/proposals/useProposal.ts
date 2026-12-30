"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";
import type { Proposal } from "@/types/proposal";

export const proposalKey = (id: string) => ["proposal", id];

/**
 * Starts with what the server already loaded, and every save puts the server's answer straight
 * into the cache, so nothing is fetched again. It only keeps checking while Claude is writing or an email is going out.
 */
export function useProposal(initial: Proposal) {
  return useQuery({
    queryKey: proposalKey(initial.id),
    queryFn: () => apiJson<Proposal>(`/api/proposals/${initial.id}`),
    initialData: initial,
    staleTime: 60_000,
    refetchInterval: (query) => (query.state.data?.isWriting || query.state.data?.clientEmail?.state === "sending" ? 4000 : false),
  });
}
