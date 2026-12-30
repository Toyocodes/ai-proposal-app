"use client";

import { useTeamAction } from "@/hooks/team/useTeamAction";
import { postJson } from "@/lib/api/sendJson";

/** Takes the new owner's id. */
export const useReassignProposals = (fromId: string) =>
  useTeamAction<string>((newOwnerId) => postJson(`/api/team/${fromId}/reassign`, { newOwnerId }));
