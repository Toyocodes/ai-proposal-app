"use client";

import { useTeamAction } from "@/hooks/team/useTeamAction";
import { postJson } from "@/lib/api/sendJson";
import type { Role } from "@/types/user";

type NewPerson = { name: string; email: string; role: Role };

export const useAddPerson = () => useTeamAction<NewPerson>((person) => postJson("/api/team", person));
