"use client";

import { useDownloadPdf } from "@/hooks/delivery/useDownloadPdf";
import { Button } from "./Button";
import { ErrorNotice } from "./ErrorNotice";

type DownloadPdfButtonProps = { path: string; variant?: "outline" | "brightOutline" | "dangerOutline" | "bright" };

export function DownloadPdfButton({ path, variant = "outline" }: DownloadPdfButtonProps) {
  const download = useDownloadPdf(path);
  return (
    <>
      <Button variant={variant} icon="download" busy={download.isPending} busyLabel="Creating the PDF…" onClick={() => download.mutate()}>
        Download PDF
      </Button>
      <ErrorNotice error={download.error} />
    </>
  );
}
