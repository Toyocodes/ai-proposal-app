"use client";

import { useProposalAction } from "@/hooks/proposal-action/useProposalAction";
import { sendJson } from "@/lib/api/sendJson";
import type { SectionKey } from "@/types/proposal";

export function useEditSection(id: string, key: SectionKey) {
  return useProposalAction<string>({
    id,
    kind: "edit",
    send: (body, version) => sendJson("PATCH", `/api/proposals/${id}/sections/${key}`, { version, body }),
  });
}
