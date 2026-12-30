"use client";

import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/apiFetch";
import { saveFile } from "@/lib/api/saveFile";

export function useDownloadTestPdf() {
  return useMutation({
    mutationFn: async (setupKey: string) => {
      const response = await apiFetch("/api/setup-check/pdf", {
        method: "POST",
        headers: { "x-setup-key": setupKey },
      });
      await saveFile(response, "koya-setup-check.pdf");
    },
  });
}
