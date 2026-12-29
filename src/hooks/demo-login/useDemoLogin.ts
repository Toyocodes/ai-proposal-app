"use client";

import { useMutation } from "@tanstack/react-query";
import type { LoginResult } from "@/hooks/login/useLogin";
import { postJson } from "@/lib/api/sendJson";
import type { Role } from "@/types/user";

export function useDemoLogin(next: string | null) {
  return useMutation({
    mutationFn: (role: Role) => postJson<LoginResult>("/api/auth/demo-login", { role }),
    onSuccess: ({ home }) => window.location.assign(next ?? home),
  });
}
