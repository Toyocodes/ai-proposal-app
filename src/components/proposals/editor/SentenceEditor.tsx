"use client";

import { useMemo } from "react";
import { useSentenceEditor } from "@/hooks/sections/useSentenceEditor";
import { PLACEHOLDERS, type Placeholder } from "@/lib/proposals/placeholders";
import type { ProposalDetails } from "@/types/proposal";

type SentenceEditorProps = {
  id: string;
  label: string;
  text: string;
  /** The details as they are in the boxes right now. */
  details: ProposalDetails;
  /** Chips that can't be removed. */
  locked: Placeholder[];
  disabled: boolean;
  onChange: (text: string) => void;
};

export function SentenceEditor({ id, label, text, details, locked, disabled, onChange }: SentenceEditorProps) {
  const chips = useMemo(
    () =>
      PLACEHOLDERS.map((placeholder) => {
        const value = details[placeholder.field].trim();
        return { token: placeholder.token, label: value || `${placeholder.label.toLowerCase()} not filled in yet`, isEmpty: !value };
      }),
    [details],
  );
  const { notice, ...editor } = useSentenceEditor({ text, chips, locked, onChange });

  return (
    <div className="flex flex-col gap-[7px]">
      <span id={`${id}-label`} className="text-sm font-semibold">
        {label}
      </span>
      <div
        {...editor}
        id={id}
        role="textbox"
        aria-multiline="true"
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-note`}
        aria-disabled={disabled}
        tabIndex={0}
        contentEditable={disabled ? false : "plaintext-only"}
        suppressContentEditableWarning
        className="min-h-24 rounded-xl border border-control-line bg-surface px-3.5 py-3 text-[15px] leading-[1.9] whitespace-pre-wrap wrap-anywhere text-ink"
      />
      <span
        id={`${id}-note`}
        role="status"
        className={notice ? "rounded-xl bg-info-bg px-3.5 py-2.5 text-sm font-semibold text-info" : "text-[13px] text-muted"}
      >
        {notice || "The highlighted part comes from the box above, and updates by itself."}
      </span>
    </div>
  );
}
