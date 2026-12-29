"use client";

import { useProposalAction } from "@/hooks/proposal-action/useProposalAction";
import { postJson } from "@/lib/api/sendJson";
import type { SectionKey } from "@/types/proposal";

export function useRegenerateSection(id: string, key: SectionKey) {
  return useProposalAction<string>({
    id,
    kind: "claude",
    send: (instruction, version) =>
      postJson(`/api/proposals/${id}/sections/${key}/regenerate`, { version, instruction }),
  });
}
