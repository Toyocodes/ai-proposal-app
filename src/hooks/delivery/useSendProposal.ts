"use client";

import { useProposalAction } from "@/hooks/proposals/useProposalAction";
import { postJson } from "@/lib/api/sendJson";

/** Emails the client. Used by both "Send to client" and "Try again", so only one can run at a time. */
export function useSendProposal(id: string) {
  return useProposalAction<void>({
    id,
    kind: "submit",
    send: () => postJson(`/api/proposals/${id}/send`, {}),
  });
}
