"use client";

import { useProposalAction } from "@/hooks/proposals/useProposalAction";
import { postJson } from "@/lib/api/sendJson";

/** Takes a submitted or approved proposal back to edit it. */
export function useReopenProposal(id: string) {
  return useProposalAction<void>({
    id,
    kind: "edit",
    send: (_input, version) => postJson(`/api/proposals/${id}/reopen`, { version }),
  });
}
