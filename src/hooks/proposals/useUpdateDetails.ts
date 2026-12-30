"use client";

import { useProposalAction } from "@/hooks/proposals/useProposalAction";
import { sendJson } from "@/lib/api/sendJson";
import type { ProposalDetails } from "@/types/proposal";

export function useUpdateDetails(id: string) {
  return useProposalAction<Partial<ProposalDetails>>({
    id,
    kind: "edit",
    send: (changes, version) => sendJson("PATCH", `/api/proposals/${id}`, { version, changes }),
  });
}
