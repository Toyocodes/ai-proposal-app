"use client";

import { useTeamAction } from "@/hooks/team/useTeamAction";
import { sendJson } from "@/lib/api/sendJson";
import type { Role } from "@/types/user";

type Change = { role: Role } | { isActive: boolean };

export const useUpdatePerson = (id: string) => useTeamAction<Change>((change) => sendJson("PATCH", `/api/team/${id}`, change));
