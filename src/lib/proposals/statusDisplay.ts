import type { Tone } from "@/components/ui/tones";
import type { ProposalStatus } from "@/types/proposal";

export const STATUS_DISPLAY: Record<ProposalStatus, { tone: Tone; label: string }> = {
  draft: { tone: "neutral", label: "Draft" },
  needs_input: { tone: "warn", label: "Needs your input" },
  pending_approval: { tone: "info", label: "With manager" },
  approved: { tone: "ok", label: "Approved" },
  rejected: { tone: "bad", label: "Rejected" },
  sent: { tone: "neutral", label: "Sent" },
  delivery_failed: { tone: "bad", label: "Email failed" },
};

/** Anything later has to be taken back from the manager first. */
export const isEditable = (status: ProposalStatus) => ["draft", "needs_input", "rejected"].includes(status);
