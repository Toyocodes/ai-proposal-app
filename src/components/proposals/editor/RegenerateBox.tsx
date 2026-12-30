"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { TextField } from "@/components/ui/Field";
import { useRegenerateSection } from "@/hooks/sections/useRegenerateSection";
import { splitRequest, type SplitRequest } from "@/lib/proposals/boxRequests";
import type { BoxSection } from "@/lib/proposals/sentence";
import type { SectionKey } from "@/types/proposal";
import { SetInBox } from "./SetInBox";

type RegenerateBoxProps = {
  proposalId: string;
  sectionKey: SectionKey;
  locked: boolean;
  onClose: () => void;
  onOpenBox: (box: BoxSection) => void;
};

export function RegenerateBox({ proposalId, sectionKey, locked, onClose, onOpenBox }: RegenerateBoxProps) {
  const [instruction, setInstruction] = useState("");
  /** Set when the instruction asks for a new price or timeline, which Claude is never asked to change. */
  const [boxRequest, setBoxRequest] = useState<SplitRequest | null>(null);
  const regenerate = useRegenerateSection(proposalId, sectionKey);

  function submit(event: FormEvent) {
    event.preventDefault();
    const request = splitRequest(instruction);
    if (request.boxes.length > 0) {
      regenerate.reset();
      return setBoxRequest(request);
    }
    regenerate.mutate(instruction, { onSuccess: onClose });
  }

  function sendRest(rest: string) {
    setInstruction(rest);
    setBoxRequest(null);
    regenerate.mutate(rest, { onSuccess: onClose });
  }

  function openBox(box: BoxSection, rest: string) {
    onOpenBox(box);
    // With nothing left for Claude to do, this box has done its job.
    if (!rest && boxRequest?.boxes.length === 1) onClose();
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
        onChange={(event) => {
          setInstruction(event.target.value);
          setBoxRequest(null);
        }}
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
      {boxRequest && (
        <SetInBox
          request={boxRequest}
          locked={locked}
          onOpenBox={(box) => openBox(box, boxRequest.rest)}
          onSendRest={() => sendRest(boxRequest.rest)}
        />
      )}
      <ErrorNotice error={regenerate.error} />
    </form>
  );
}
