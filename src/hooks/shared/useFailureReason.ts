"use client";

import { useQuery } from "@tanstack/react-query";
import { apiJson } from "@/lib/api/apiFetch";

/** Next.js hides a page's real error from the browser, so we ask the server what is wrong. */
export function useFailureReason() {
  const { data, error, isPending } = useQuery({
    queryKey: ["failure-reason"],
    queryFn: () => apiJson<{ reason: string | null }>("/api/status"),
    staleTime: 0,
    retry: false,
  });
  if (isPending) return "Checking what went wrong…";
  if (error) return error.message;
  return data.reason
    ? `This happened because ${data.reason}.`
    : "The database is working, so this looks like a fault in the page itself, or a problem that has already passed.";
}
