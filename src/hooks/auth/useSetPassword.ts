"use client";

import { useMutation } from "@tanstack/react-query";
import type { LoginResult } from "@/hooks/auth/useLogin";
import { postJson } from "@/lib/api/sendJson";

export function useSetPassword(token: string) {
  return useMutation({
    mutationFn: (password: string) => postJson<LoginResult>("/api/set-password", { token, password }),
    // A full page load, so nothing cached for someone else on this computer can appear.
    onSuccess: ({ home }) => window.location.assign(home),
  });
}
