import { ErrorNotice } from "@/components/ui/ErrorNotice";
import type { GapFields } from "@/hooks/proposals/useGapFields";
import { countIssues } from "@/lib/proposals/countIssues";
import { panelFields } from "@/lib/proposals/gapFields";
import type { Proposal } from "@/types/proposal";
import { DetailField } from "./DetailField";
import { SubmitButton } from "./SubmitButton";

const SAVE_STATE = { idle: "", saving: "Saving…", saved: "Saved.", unsaved: "Not saved yet." };

function describe(gaps: number, checks: number, inputs: number) {
  if (gaps > 0) {
    const left = gaps === 1 ? (inputs > 1 ? "1 detail to go" : "1 detail to fill in") : `${gaps} details to fill in`;
    return [left, "Claude left these blank instead of guessing. They appear in the draft as you type."];
  }
  if (checks > 0) return [`${checks} ${checks === 1 ? "fact" : "facts"} to check`, "Look for “Check this” in the draft."];
  return ["Ready to submit", "Read it through once, then submit it."];
}

/** What is left before this can go to a manager, with a box for each detail Claude left blank. */
export function GapPanel({ proposal, fields }: { proposal: Proposal; fields: GapFields }) {
  const { gaps, checks } = countIssues(fields.details, proposal.sections);
  const inputs = panelFields(proposal);
  const [headline, description] = describe(gaps, checks, inputs.length);

  return (
    <section className="flex flex-col gap-4 rounded-[20px] bg-panel p-6 text-bright-ink">
      <div className="flex flex-col gap-1.5">
        <h2 className="font-heading text-2xl leading-[1.1] font-bold tracking-[-0.015em]">{headline}</h2>
        <p className="text-[15px] leading-[1.45] text-bright-muted">{description}</p>
      </div>
      {inputs.map((placeholder) => (
        <DetailField
          key={placeholder.field}
          id={`gap-${placeholder.field}`}
          placeholder={placeholder}
          value={fields.details[placeholder.field]}
          onChange={(value) => fields.type(placeholder.field, value)}
          onBlur={fields.save}
          onEnter={fields.save}
        />
      ))}
      <p role="status" className="min-h-5 text-sm font-semibold text-bright-muted">
        {SAVE_STATE[fields.state]}
      </p>
      {fields.state !== "saving" && <ErrorNotice error={fields.error} />}
      {fields.error && fields.state === "unsaved" && (
        <button type="button" onClick={fields.save} className="min-h-11 rounded-xl border border-bright-ink text-[15px] font-semibold">
          Try again
        </button>
      )}
      {gaps > 0 && checks > 0 && (
        <p className="text-[15px] font-semibold">
          Also {checks} {checks === 1 ? "fact" : "facts"} to check in the draft.
        </p>
      )}
      <SubmitButton proposal={proposal} isReady={gaps + checks === 0} />
    </section>
  );
}
