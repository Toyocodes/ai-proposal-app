"use client";

import type { FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { TextAreaField } from "@/components/ui/Field";
import { useSectionDraft } from "@/hooks/sections/useSectionDraft";
import { fillPlaceholders } from "@/lib/proposals/placeholders";
import { SECTION_TITLES } from "@/lib/proposals/sectionTitles";
import type { ProposalDetails, ProposalSection } from "@/types/proposal";
import { DetailField } from "./DetailField";
import { SentenceEditor } from "./SentenceEditor";
import { ValueOfferBox } from "./ValueOfferBox";

type SectionEditorProps = {
  proposalId: string;
  section: ProposalSection;
  details: ProposalDetails;
  locked: boolean;
  onClose: () => void;
};

export function SectionEditor({ proposalId, section, details, locked, onClose }: SectionEditorProps) {
  const draft = useSectionDraft({ proposalId, section, details, onSaved: onClose });
  const title = SECTION_TITLES[section.key];

  function submit(event: FormEvent) {
    event.preventDefault();
    draft.save();
  }

  return (
    <form method="post" onSubmit={submit} className="flex flex-col gap-4 rounded-[14px] bg-subtle p-4">
      {draft.boxes.map((placeholder) => (
        <DetailField
          key={placeholder.field}
          id={`edit-${placeholder.field}`}
          placeholder={placeholder}
          value={draft.details[placeholder.field]}
          disabled={draft.isSaving}
          onChange={(value) => draft.fillBox(placeholder.field, value)}
        />
      ))}
      {draft.boxes.length > 0 ? (
        <SentenceEditor
          id={`edit-${section.key}`}
          label={`${title} text`}
          text={draft.text}
          details={draft.details}
          locked={draft.lockedChips}
          disabled={draft.isSaving}
          onChange={draft.setText}
        />
      ) : (
        <TextAreaField
          id={`edit-${section.key}`}
          label={`Edit ${title}`}
          rows={Math.min(16, Math.max(5, Math.ceil(section.body.length / 65)))}
          value={draft.text}
          disabled={draft.isSaving}
          autoFocus
          onChange={(event) => draft.setText(event.target.value)}
        />
      )}
      {draft.offer && (
        <ValueOfferBox offer={draft.offer} mustAnswer={draft.mustAnswer} onYes={draft.acceptOffer} onNo={draft.declineOffer} />
      )}
      {draft.changedElsewhere && (
        <Alert tone="warn">
          This section was changed somewhere else after you opened it. Saving replaces this text: “
          {fillPlaceholders(section.body, details).map(({ text }) => text).join("")}”
        </Alert>
      )}
      <ErrorNotice error={draft.error} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="small" disabled={locked} busy={draft.isSaving} busyLabel="Saving…">
          Save
        </Button>
        <Button variant="subtle" size="small" disabled={draft.isSaving} onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
