"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { TechnicalDetails } from "@/components/ui/TechnicalDetails";
import { useFailureReason } from "@/hooks/failure-reason/useFailureReason";

/** Shown when a page can't load. The server has already logged the exact error. */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const reason = useFailureReason();
  useEffect(() => console.error(error), [error]);

  return (
    <main className="m-auto flex min-h-screen max-w-lg flex-col items-start justify-center gap-5 px-4">
      <PageHeader title="This page didn't load" description={`${reason} Nothing you saved has been lost.`} />
      <Button icon="refresh" onClick={() => retry()}>
        Try again
      </Button>
      <TechnicalDetails>
        {error.digest ? `Error reference ${error.digest}. Search for it in the server logs.` : error.message}
      </TechnicalDetails>
    </main>
  );
}
