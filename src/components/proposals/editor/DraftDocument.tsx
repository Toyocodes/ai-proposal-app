import { StatusPill } from "@/components/ui/StatusPill";
import { formatDay } from "@/lib/format/dates";
import { SECTION_TITLES } from "@/lib/proposals/sectionTitles";
import { STATUS_DISPLAY } from "@/lib/proposals/statusDisplay";
import type { Proposal } from "@/types/proposal";
import { ProposalBody } from "../shared/ProposalBody";
import { FactChecks } from "./FactChecks";

export function DraftDocument({ proposal }: { proposal: Proposal }) {
  const { details, sections, salespersonName, status } = proposal;
  const { tone, label } = STATUS_DISPLAY[status];

  return (
    <article className="overflow-hidden rounded-[20px] border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-7 py-[18px]">
        <span className="text-[15px] font-semibold">Draft written by Claude from your notes</span>
        <StatusPill tone={tone}>{label}</StatusPill>
      </div>
      <dl className="flex flex-wrap gap-x-8 gap-y-2 border-t border-line px-7 py-4 text-sm">
        <Fact label="Prepared by">{salespersonName}</Fact>
        <Fact label="Date of call">{formatDay(details.date_of_call)}</Fact>
        <Fact label="Prepared">Set when approved</Fact>
      </dl>
      {sections.map(({ key, body, checks }) => (
        <section key={key} aria-labelledby={key} className="flex flex-col gap-3 border-t border-line px-7 py-[22px]">
          <h2 id={key} className="font-heading text-xl font-bold tracking-[-0.01em]">
            {SECTION_TITLES[key]}
          </h2>
          <ProposalBody body={body} details={details} />
          <FactChecks checks={checks} />
        </section>
      ))}
    </article>
  );
}

function Fact({ label, children }: { label: string; children: string }) {
  return (
    <div className="flex gap-1.5">
      <dt className="text-muted">{label}:</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}
