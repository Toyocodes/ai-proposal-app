"use client";

import { ClientMessage } from "@/components/client-view/ClientMessage";
import { Button } from "@/components/ui/Button";

/** For a client, so it says nothing technical. The exact error is in the server log. */
export default function ClientPageError({ retry }: { error: Error; retry: () => void }) {
  return (
    <ClientMessage title="We couldn't open your proposal">
      There&apos;s a fault on our side, and your link is fine. Please try again in a few minutes, or reply to the email we sent you.
      <Button className="mt-5" icon="refresh" onClick={() => retry()}>
        Try again
      </Button>
    </ClientMessage>
  );
}
