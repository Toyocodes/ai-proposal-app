"use client";

import { useMutation } from "@tanstack/react-query";
import { postJson } from "@/lib/api/postJson";
import type { ProposalDetails } from "@/types/proposal";

export function useCreateProposal() {
  return useMutation({
    mutationFn: (details: ProposalDetails) => postJson<{ id: string }>("/api/proposals", details),
  });
}
