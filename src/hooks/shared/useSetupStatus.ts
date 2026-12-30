"use client";

import { useMutation } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";

type SetupStatus = { settings: { name: string; isSet: boolean }[] };

export function useSetupStatus() {
  return useMutation({
    mutationFn: (setupKey: string) =>
      apiJson<SetupStatus>("/api/setup-check/status", {
        method: "POST",
        headers: { "x-setup-key": setupKey },
      }),
  });
}
