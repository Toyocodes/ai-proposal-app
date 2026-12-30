"use client";

import { useIsMutating } from "@tanstack/react-query";

/** True while Claude is rewriting any section, so the other buttons can lock. */
export function useIsClaudeBusy(id: string) {
  return useIsMutating({ mutationKey: ["change", id, "claude"] }) > 0;
}
