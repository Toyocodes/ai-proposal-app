import { formatMoment } from "@/lib/format/dates";
import type { Proposal } from "@/types/proposal";

/** Drafted, Submitted, Approved, Sent to client, each with when it happened. */
export function ProgressBar({ proposal: { draftedAt, review, status, clientEmail } }: { proposal: Proposal }) {
  const steps = [
    { label: "Drafted", at: draftedAt },
    { label: "Submitted", at: review?.submittedAt },
    { label: "Approved", at: review?.decidedAt },
    { label: "Sent to client", at: status === "sent" ? clientEmail?.at : null },
  ];
  return (
    <ol aria-label="Progress" className="flex flex-wrap gap-3">
      {steps.map(({ label, at }) => (
        <li key={label} className="flex flex-[1_1_130px] flex-col gap-[9px]">
          <span aria-hidden="true" className={`h-2 rounded-full ${at ? "bg-ok" : "bg-line"}`} />
          <span className="text-sm font-semibold">{label}</span>
          <span className="-mt-[7px] text-[13px] text-muted">{at ? formatMoment(at) : "Not yet"}</span>
        </li>
      ))}
    </ol>
  );
}
