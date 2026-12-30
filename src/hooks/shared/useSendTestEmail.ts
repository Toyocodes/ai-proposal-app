"use client";

import { useMutation } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";

export function useSendTestEmail() {
  return useMutation({
    mutationFn: (setupKey: string) =>
      apiJson<{ ok: true }>("/api/setup-check/email", {
        method: "POST",
        headers: { "x-setup-key": setupKey },
      }),
  });
}
