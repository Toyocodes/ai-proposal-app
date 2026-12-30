"use client";

import { useProposalAction } from "@/hooks/proposals/useProposalAction";
import { postJson } from "@/lib/api/sendJson";

export function useSubmitProposal(id: string) {
  return useProposalAction<void>({
    id,
    kind: "submit",
    send: (_input, version) => postJson(`/api/proposals/${id}/submit`, { version }),
  });
}
