"use client";

import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/apiFetch";

export function useLogout() {
  return useMutation({
    mutationFn: () => apiFetch("/api/auth/logout", { method: "POST" }),
    // A full page load clears everything held for this person.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    onSuccess: () => window.location.assign("/login"),
  });
}
