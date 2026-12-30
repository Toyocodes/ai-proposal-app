"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import type { Proposal } from "@/types/proposal";
import { proposalKey } from "./useProposal";

/** Uses the proposal a save returned as the cached copy, instead of asking the server for it again. */
export function useStoreProposal() {
  const queryClient = useQueryClient();
  return useCallback(
    async (proposal: Proposal) => {
      // An older answer still on its way must not replace this one.
      await queryClient.cancelQueries({ queryKey: proposalKey(proposal.id) });
      queryClient.setQueryData(proposalKey(proposal.id), proposal);
      await queryClient.invalidateQueries({ queryKey: ["proposals"] });
    },
    [queryClient],
  );
}
