"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";
import type { Proposal } from "@/types/proposal";

export const proposalKey = (id: string) => ["proposal", id];

/** Starts with what the server already loaded, and keeps checking while Claude is writing. */
export function useProposal(initial: Proposal) {
  return useQuery({
    queryKey: proposalKey(initial.id),
    queryFn: () => apiJson<Proposal>(`/api/proposals/${initial.id}`),
    initialData: initial,
    refetchInterval: (query) => (query.state.data?.isWriting ? 4000 : false),
  });
}
