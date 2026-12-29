"use client";

import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { proposalKey } from "@/hooks/proposal/useProposal";
import { useStoreProposal } from "@/hooks/proposal/useStoreProposal";
import { ApiError } from "@/lib/api/apiFetch";
import type { Proposal } from "@/types/proposal";

/** These mean the screen is out of date, so the latest version is worth loading. */
const OUT_OF_DATE = ["changed", "busy", "locked", "not_found", "section_failed"];

type Options<Input> = {
  id: string;
  kind: "edit" | "claude";
  send: (input: Input, version: number) => Promise<Proposal>;
};

/**
 * Shared by everything that changes a proposal. Changes to one proposal run one at a time, and each
 * says which version it is based on, so the server can refuse to overwrite newer text.
 */
export function useProposalAction<Input>({ id, kind, send }: Options<Input>) {
  const queryClient = useQueryClient();
  const store = useStoreProposal();
  return useMutation({
    mutationKey: ["change", id, kind],
    scope: { id: `proposal-${id}` },
    mutationFn: (input: Input) => send(input, queryClient.getQueryData<Proposal>(proposalKey(id))?.version ?? 0),
    onSuccess: store,
    onError: (error) => {
      if (error instanceof ApiError && OUT_OF_DATE.includes(error.code)) {
        return queryClient.invalidateQueries({ queryKey: proposalKey(id) });
      }
    },
  });
}

/** True while Claude is rewriting any section, so the other buttons can lock. */
export function useIsClaudeBusy(id: string) {
  return useIsMutating({ mutationKey: ["change", id, "claude"] }) > 0;
}
