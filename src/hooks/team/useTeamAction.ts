"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { teamKey } from "@/hooks/team/useTeam";
import type { TeamNotice } from "@/types/team";

/** Shared by everything on the Team page: one change at a time, then show what is really stored. */
export function useTeamAction<Input>(send: (input: Input) => Promise<TeamNotice>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: send,
    scope: { id: "team" },
    onSettled: () => queryClient.invalidateQueries({ queryKey: teamKey }),
  });
}
