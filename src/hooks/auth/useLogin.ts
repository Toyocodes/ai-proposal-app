"use client";

import { useMutation } from "@tanstack/react-query";
import { postJson } from "@/lib/api/sendJson";

export type LoginResult = { home: string };

export function useLogin(next: string | null) {
  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      postJson<LoginResult>("/api/auth/login", credentials),
    // A full page load, so nothing cached for a previous person can appear.
    onSuccess: ({ home }) => window.location.assign(next ?? home),
  });
}
