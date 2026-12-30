"use client";

import { useProposalAction } from "@/hooks/proposals/useProposalAction";
import { postJson } from "@/lib/api/sendJson";

/** After checking the Sent folder: did the unconfirmed email go out? */
export function useResolveSend(id: string, emailId: string) {
  return useProposalAction<boolean>({
    id,
    kind: "submit",
    send: (wasSent) => postJson(`/api/proposals/${id}/resolve-send`, { emailId, wasSent }),
  });
}
