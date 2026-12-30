"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { proposalKey } from "@/hooks/proposals/useProposal";
import { ApiError } from "@/lib/api/apiFetch";
import { sendJson } from "@/lib/api/sendJson";
import type { Proposal } from "@/types/proposal";

/** Deletes a draft that was never submitted, then goes back to the list. */
export function useDeleteDraft(id: string) {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    scope: { id: `proposal-${id}` },
    mutationFn: () =>
      sendJson("DELETE", `/api/proposals/${id}`, {
        version: queryClient.getQueryData<Proposal>(proposalKey(id))?.version ?? 0,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["proposals"] });
      router.push("/proposals");
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        return queryClient.invalidateQueries({ queryKey: proposalKey(id) });
      }
    },
  });
}
