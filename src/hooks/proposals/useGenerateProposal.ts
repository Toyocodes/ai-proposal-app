"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { proposalKey } from "@/hooks/proposals/useProposal";
import { useStoreProposal } from "@/hooks/proposals/useStoreProposal";
import { postJson } from "@/lib/api/sendJson";
import type { Proposal } from "@/types/proposal";

/** Asks Claude for a draft. If that fails, the proposal is read once more to show what was recorded. */
export function useGenerateProposal() {
  const queryClient = useQueryClient();
  const store = useStoreProposal();
  return useMutation({
    mutationFn: (id: string) => postJson<Proposal>(`/api/proposals/${id}/generate`, {}),
    onSuccess: store,
    onError: (_error, id) => queryClient.invalidateQueries({ queryKey: proposalKey(id) }),
  });
}
