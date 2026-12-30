"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { proposalKey } from "@/hooks/proposals/useProposal";
import { useStoreProposal } from "@/hooks/proposals/useStoreProposal";
import { ApiError } from "@/lib/api/apiFetch";
import { readNotRecorded } from "@/lib/client-email/notRecorded";
import type { Proposal } from "@/types/proposal";

/** These record what happened before they fail, so the latest version is worth loading. */
const RECORDED = ["section_failed", "submitted_not_notified", "pdf_failed"];

/** 409 means the proposal has moved on since this screen loaded it. */
const isOutOfDate = (error: unknown) =>
  error instanceof ApiError && ([404, 409].includes(error.status) || RECORDED.includes(error.code) || readNotRecorded(error.code) !== null);

type Options<Input> = {
  id: string;
  kind: "edit" | "claude" | "submit";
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
      if (isOutOfDate(error)) {
        return queryClient.invalidateQueries({ queryKey: proposalKey(id) });
      }
    },
  });
}
