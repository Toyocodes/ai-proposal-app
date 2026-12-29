"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { TextField } from "@/components/ui/Field";
import { useRegenerateSection } from "@/hooks/regenerate-section/useRegenerateSection";
import type { SectionKey } from "@/types/proposal";

type RegenerateBoxProps = { proposalId: string; sectionKey: SectionKey; locked: boolean; onClose: () => void };

export function RegenerateBox({ proposalId, sectionKey, locked, onClose }: RegenerateBoxProps) {
  const [instruction, setInstruction] = useState("");
  const regenerate = useRegenerateSection(proposalId, sectionKey);

  function submit(event: FormEvent) {
    event.preventDefault();
    regenerate.mutate(instruction, { onSuccess: onClose });
  }

  return (
    <form method="post" onSubmit={submit} className="flex flex-col gap-2.5 rounded-[14px] bg-subtle p-4">
      <TextField
        id={`regenerate-${sectionKey}`}
        label="What should change?"
        placeholder="Tell Claude what to change"
        maxLength={1000}
        value={instruction}
        disabled={regenerate.isPending}
        autoFocus
        onChange={(event) => setInstruction(event.target.value)}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          size="small"
          disabled={locked || !instruction.trim()}
          busy={regenerate.isPending}
          busyLabel="Claude is rewriting…"
        >
          Regenerate section
        </Button>
        <Button variant="subtle" size="small" disabled={regenerate.isPending} onClick={onClose}>
          Cancel
        </Button>
        <span className="text-[13px] text-muted">Other sections stay as they are.</span>
      </div>
      <ErrorNotice error={regenerate.error} />
    </form>
  );
}
