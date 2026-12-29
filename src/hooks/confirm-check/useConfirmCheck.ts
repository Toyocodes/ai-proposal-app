"use client";

import { useProposalAction } from "@/hooks/proposal-action/useProposalAction";
import { postJson } from "@/lib/api/sendJson";
import type { SectionKey } from "@/types/proposal";

export function useConfirmCheck(id: string, key: SectionKey) {
  return useProposalAction<string>({
    id,
    kind: "edit",
    send: (text, version) => postJson(`/api/proposals/${id}/sections/${key}/confirm-check`, { version, text }),
  });
}
