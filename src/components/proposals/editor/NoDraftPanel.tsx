"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useGenerateProposal } from "@/hooks/generate-proposal/useGenerateProposal";
import type { Proposal } from "@/types/proposal";
import { TechnicalDetails } from "../shared/TechnicalDetails";

/** Shown until there is a draft: while Claude writes, after a failure, or if writing never started. */
export function NoDraftPanel({ proposal }: { proposal: Proposal }) {
  const generate = useGenerateProposal();

  if (proposal.isWriting || generate.isPending) {
    return (
      <Card title="Claude is writing the draft">
        <p role="status" className="text-muted">
          This usually takes under a minute. Your details are saved, and the draft will appear here.
        </p>
      </Card>
    );
  }

  const { problem } = proposal;
  const message = problem?.message ?? generate.error?.message;
  return (
    <Card title={message ? "The draft wasn't written" : "No draft yet"}>
      {message ? <Alert tone="bad">{message}</Alert> : <p className="text-muted">Your details are saved.</p>}
      <Button
        className="self-start"
        icon={message ? "refresh" : undefined}
        onClick={() => generate.mutate(proposal.id)}
      >
        {message ? "Try again" : "Generate proposal"}
      </Button>
      {problem && <TechnicalDetails>{problem.detail}</TechnicalDetails>}
    </Card>
  );
}
