"use client";

import { Alert } from "@/components/ui/Alert";
import { TwoColumns } from "@/components/ui/TwoColumns";
import { useGapFields } from "@/hooks/gap-fields/useGapFields";
import type { Proposal } from "@/types/proposal";
import { ActivityList } from "../shared/ActivityList";
import { ClaudeNotes } from "./ClaudeNotes";
import { DraftDocument } from "./DraftDocument";
import { GapPanel } from "./GapPanel";

/** The draft beside its panel. They share what is being typed, so the draft updates instantly. */
export function ProposalEditor({ proposal }: { proposal: Proposal }) {
  const fields = useGapFields(proposal);
  const side = (
    <>
      <GapPanel proposal={proposal} fields={fields} />
      <ClaudeNotes notes={proposal.claudeNotes} />
      <ActivityList activity={proposal.activity} />
    </>
  );
  return (
    <TwoColumns sideFirst side={side}>
      {proposal.isWriting && <Alert tone="info">Claude is rewriting a section. You can edit again when it finishes.</Alert>}
      <DraftDocument proposal={proposal} details={fields.details} />
    </TwoColumns>
  );
}
