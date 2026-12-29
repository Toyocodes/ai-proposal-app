"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TechnicalDetails } from "@/components/ui/TechnicalDetails";
import { useGenerateProposal } from "@/hooks/generate-proposal/useGenerateProposal";
import type { Proposal } from "@/types/proposal";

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

  // The latest attempt first. After a reload, only the recorded problem is left.
  const problem = generate.error ?? proposal.problem;
  return (
    <Card title={problem ? "The draft wasn't written" : "No draft yet"}>
      {problem ? <Alert tone="bad">{problem.message}</Alert> : <p className="text-muted">Your details are saved.</p>}
      <Button
        className="self-start"
        icon={problem ? "refresh" : undefined}
        onClick={() => generate.mutate(proposal.id)}
      >
        {problem ? "Try again" : "Generate proposal"}
      </Button>
      {problem && "detail" in problem && typeof problem.detail === "string" && (
        <TechnicalDetails>{problem.detail}</TechnicalDetails>
      )}
    </Card>
  );
}
