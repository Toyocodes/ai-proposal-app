"use client";

import { useProposalAction } from "@/hooks/proposals/useProposalAction";
import { postJson } from "@/lib/api/sendJson";

/** "Email again", for managers who weren't told about a submission. */
export function useResendNotice(id: string) {
  return useProposalAction<void>({
    id,
    kind: "edit",
    send: () => postJson(`/api/proposals/${id}/notify`, {}),
  });
}
