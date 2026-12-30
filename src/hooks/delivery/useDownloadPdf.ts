"use client";

import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/apiFetch";
import { saveFile } from "@/lib/api/saveFile";

/** Downloads a PDF from one of our routes, so a failure shows a message instead of a broken file. */
export function useDownloadPdf(path: string) {
  return useMutation({
    mutationFn: async () => {
      const response = await apiFetch(path);
      const name = response.headers.get("content-disposition")?.match(/filename="([^"]+)"/)?.[1];
      await saveFile(response, name ?? "Proposal.pdf");
    },
  });
}
