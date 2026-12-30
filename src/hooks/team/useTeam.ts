"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";
import type { Team } from "@/types/team";

export const teamKey = ["team"];

/** Refreshes on return to the tab, so it soon shows that someone has joined. */
export function useTeam() {
  return useQuery({
    queryKey: teamKey,
    queryFn: () => apiJson<Team>("/api/team"),
    refetchOnWindowFocus: "always",
  });
}
