"use client";

import { Alert } from "@/components/ui/Alert";
import { TwoColumns } from "@/components/ui/TwoColumns";
import { useGapFields } from "@/hooks/proposals/useGapFields";
import { isEditable } from "@/lib/proposals/statusDisplay";
import type { Proposal } from "@/types/proposal";
import { ActivityList } from "../shared/ActivityList";
import { ChangesRequested } from "./ChangesRequested";
import { ClaudeNotes } from "./ClaudeNotes";
import { DeleteDraft } from "./DeleteDraft";
import { DraftDocument } from "./DraftDocument";
import { GapPanel } from "./GapPanel";
import { WaitingPanel } from "./WaitingPanel";

/** The draft beside its panel. They share what is being typed, so the draft updates instantly. */
export function ProposalEditor({ proposal }: { proposal: Proposal }) {
  const fields = useGapFields(proposal);
  const editable = isEditable(proposal.status);
  const side = (
    <>
      {editable ? <GapPanel proposal={proposal} fields={fields} /> : <WaitingPanel proposal={proposal} />}
      {editable && <ClaudeNotes notes={proposal.claudeNotes} />}
      <ActivityList activity={proposal.activity} />
      <DeleteDraft proposal={proposal} />
    </>
  );
  return (
    <TwoColumns sideFirst side={side}>
      {editable && <ChangesRequested review={proposal.review} />}
      {proposal.isWriting && <Alert tone="info">Claude is rewriting a section. You can edit again when it finishes.</Alert>}
      <DraftDocument proposal={proposal} details={fields.details} />
    </TwoColumns>
  );
}
