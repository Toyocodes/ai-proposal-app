"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";
import { checkEvery } from "@/lib/api/checkEvery";
import type { Proposal } from "@/types/proposal";

export const proposalKey = (id: string) => ["proposal", id];

/** Waiting on someone or something else: a manager, Claude, or an email that isn't settled. */
const isWaiting = ({ status, isWriting, clientEmail }: Proposal) =>
  status === "pending_approval" || isWriting || clientEmail?.state === "sending" || clientEmail?.state === "unknown";

/**
 * Starts with what the server already loaded, and every save puts the server's answer straight
 * into the cache, so nothing is fetched again. It checks by itself only
 * while the proposal is waiting, and whenever the person comes back to the tab.
 */
export function useProposal(initial: Proposal) {
  return useQuery({
    queryKey: proposalKey(initial.id),
    queryFn: () => apiJson<Proposal>(`/api/proposals/${initial.id}`),
    initialData: initial,
    staleTime: 60_000,
    refetchInterval: checkEvery(5, isWaiting),
    refetchOnWindowFocus: "always",
    // Reopening a page shows the copy kept from last time. If the server just sent a newer one, get it now.
    refetchOnMount: ({ state }) => (state.data && state.data.updatedAt < initial.updatedAt ? "always" : true),
  });
}
