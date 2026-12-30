"use client";

import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { useSubmitProposal } from "@/hooks/approvals/useSubmitProposal";
import type { Proposal } from "@/types/proposal";

/** Locked until nothing is missing. The server checks again, whatever the button says. */
export function SubmitButton({ proposal, isReady }: { proposal: Proposal; isReady: boolean }) {
  const submit = useSubmitProposal(proposal.id);
  const needsChange = proposal.status === "rejected";

  return (
    <>
      {isReady && !needsChange ? (
        <Button variant="bright" size="large" trailingIcon="arrowRight" busy={submit.isPending} busyLabel="Submitting…" onClick={() => submit.mutate()}>
          Submit for approval
        </Button>
      ) : (
        <button
          type="button"
          disabled
          className="min-h-[50px] cursor-not-allowed rounded-xl border-2 border-dashed border-bright-muted text-[15px] font-semibold text-bright-muted"
        >
          Submit for approval
        </button>
      )}
      {isReady && needsChange && (
        <p className="text-sm text-bright-muted">Make the change your manager asked for, then submit it again.</p>
      )}
      <ErrorNotice error={submit.error} />
    </>
  );
}
