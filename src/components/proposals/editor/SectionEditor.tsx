"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { TextAreaField } from "@/components/ui/Field";
import { useEditSection } from "@/hooks/edit-section/useEditSection";
import { useUnsavedWarning } from "@/hooks/unsaved-warning/useUnsavedWarning";
import { PLACEHOLDERS } from "@/lib/proposals/placeholders";
import { SECTION_TITLES } from "@/lib/proposals/sectionTitles";
import type { ProposalSection } from "@/types/proposal";

type SectionEditorProps = { proposalId: string; section: ProposalSection; locked: boolean; onClose: () => void };

function tokenHint(body: string) {
  const used = PLACEHOLDERS.filter(({ token }) => body.includes(token));
  if (used.length === 0) return undefined;
  return `${used.map(({ token, label }) => `${token} shows the ${label.toLowerCase()} from the panel`).join(", and ")}. Keep it in the text.`;
}

export function SectionEditor({ proposalId, section, locked, onClose }: SectionEditorProps) {
  const [original] = useState(section.body);
  const [text, setText] = useState(section.body);
  const edit = useEditSection(proposalId, section.key);
  useUnsavedWarning(text !== original);

  function submit(event: FormEvent) {
    event.preventDefault();
    edit.mutate(text, { onSuccess: onClose });
  }

  return (
    <form method="post" onSubmit={submit} className="flex flex-col gap-3 rounded-[14px] bg-subtle p-4">
      <TextAreaField
        id={`edit-${section.key}`}
        label={`Edit ${SECTION_TITLES[section.key]}`}
        hint={tokenHint(original)}
        rows={Math.min(16, Math.max(5, Math.ceil(original.length / 65)))}
        value={text}
        disabled={edit.isPending}
        autoFocus
        onChange={(event) => setText(event.target.value)}
      />
      {section.body !== original && !edit.isPending && (
        <Alert tone="warn">
          This section was changed somewhere else after you opened it. Saving replaces this text: “{section.body}”
        </Alert>
      )}
      <ErrorNotice error={edit.error} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="small" disabled={locked} busy={edit.isPending} busyLabel="Saving…">
          Save
        </Button>
        <Button variant="subtle" size="small" disabled={edit.isPending} onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
