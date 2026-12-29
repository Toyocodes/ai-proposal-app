"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { proposalKey } from "@/hooks/proposal/useProposal";
import { postJson } from "@/lib/api/postJson";

/** Asks Claude for a draft. Either way, the proposal is reloaded to show what really happened. */
export function useGenerateProposal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => postJson<{ ok: true }>(`/api/proposals/${id}/generate`, {}),
    onSettled: (_data, _error, id) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: proposalKey(id) }),
        queryClient.invalidateQueries({ queryKey: ["proposals"] }),
      ]),
  });
}
