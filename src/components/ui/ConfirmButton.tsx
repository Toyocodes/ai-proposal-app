"use client";

import { useState } from "react";
import { Button } from "./Button";
import type { IconName } from "./Icon";

type ConfirmButtonProps = {
  label: string;
  /** What will happen, in plain words. */
  question: string;
  confirmLabel: string;
  busyLabel: string;
  busy: boolean;
  disabled?: boolean;
  icon?: IconName;
  tone?: "plain" | "danger";
  onConfirm: () => void;
};

/** A button that explains the consequence and asks once more before doing it. */
export function ConfirmButton({ label, question, confirmLabel, busyLabel, busy, disabled, icon, tone = "plain", onConfirm }: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false);
  if (!asking && !busy) {
    return (
      <Button variant={tone === "danger" ? "dangerOutline" : "outline"} icon={icon} disabled={disabled} onClick={() => setAsking(true)}>
        {label}
      </Button>
    );
  }
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-3 rounded-[14px] border border-line bg-surface p-4 text-ink">
      <p className="text-[15px] leading-normal font-semibold">{question}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant={tone === "danger" ? "danger" : "primary"}
          size="small"
          autoFocus
          busy={busy}
          busyLabel={busyLabel}
          onClick={() => {
            setAsking(false);
            onConfirm();
          }}
        >
          {confirmLabel}
        </Button>
        <Button variant="subtle" size="small" disabled={busy} onClick={() => setAsking(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
