"use client";

import { useProposalAction } from "@/hooks/proposals/useProposalAction";
import { sendJson } from "@/lib/api/sendJson";
import type { ProposalDetails, SectionKey } from "@/types/proposal";

type SectionEdit = { body: string; details: Partial<ProposalDetails> };

/** Saves a section's text and the details shown in it, such as the price, in one step. */
export function useEditSection(id: string, key: SectionKey) {
  return useProposalAction<SectionEdit>({
    id,
    kind: "edit",
    send: ({ body, details }, version) => sendJson("PATCH", `/api/proposals/${id}/sections/${key}`, { version, body, details }),
  });
}
