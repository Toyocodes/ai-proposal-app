"use client";

import { useTeamAction } from "@/hooks/team/useTeamAction";
import { postJson } from "@/lib/api/sendJson";

/** "Send a new link", for someone who hasn't set their password. */
export const useResendInvite = (id: string) => useTeamAction<void>(() => postJson(`/api/team/${id}/invite`, {}));
