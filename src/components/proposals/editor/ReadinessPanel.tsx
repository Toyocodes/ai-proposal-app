import { findGaps } from "@/lib/proposals/findGaps";
import type { Proposal } from "@/types/proposal";

/** What is left before this can go to a manager. Phase 4 adds inputs, and Phase 5 adds submitting. */
export function ReadinessPanel({ proposal }: { proposal: Proposal }) {
  const gaps = findGaps(proposal.details);
  const checks = proposal.sections.reduce((total, section) => total + section.checks.length, 0);

  const headline = gaps.length
    ? `${gaps.length} ${gaps.length === 1 ? "detail" : "details"} to fill in`
    : checks
      ? `${checks} ${checks === 1 ? "fact" : "facts"} to check`
      : "Nothing missing";

  return (
    <section className="flex flex-col gap-4 rounded-[20px] bg-panel p-6 text-bright-ink">
      <div className="flex flex-col gap-1.5">
        <h2 className="font-heading text-2xl leading-[1.1] font-bold tracking-[-0.015em]">{headline}</h2>
        <p className="text-[15px] leading-[1.45] text-bright-muted">
          {gaps.length
            ? "Claude left these blank instead of guessing."
            : checks
              ? "Look for “Check this” in the draft."
              : "Read it through once before it goes to a manager."}
        </p>
      </div>
      {gaps.length > 0 && (
        <ul className="flex flex-col gap-2 text-[15px] font-semibold">
          {gaps.map(({ field, label }) => (
            <li key={field} className="rounded-xl border border-bright-muted px-3.5 py-2.5">
              {label}: missing
            </li>
          ))}
        </ul>
      )}
      {gaps.length > 0 && checks > 0 && (
        <p className="text-[15px] font-semibold">
          Also {checks} {checks === 1 ? "fact" : "facts"} to check in the draft.
        </p>
      )}
      <button
        type="button"
        disabled
        className="min-h-[50px] cursor-not-allowed rounded-xl border-2 border-dashed border-bright-muted text-[15px] font-semibold text-bright-muted"
      >
        Submit for approval
      </button>
      {gaps.length + checks === 0 && (
        <p className="text-sm text-bright-muted">Submitting isn&apos;t available yet.</p>
      )}
    </section>
  );
}
