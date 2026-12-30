import Link from "next/link";
import type { ProposalFilter } from "@/hooks/proposals/useProposalFilter";
import { CARD_TITLES } from "@/lib/proposals/cardTitles";
import type { CardKey, ProposalSummary } from "@/types/proposal";

const LOOKS: Record<CardKey, { box: string; title: string }> = {
  input: { box: "border-warn-card-line bg-warn-card", title: "text-warn" },
  email: { box: "border-bad-card-line bg-bad-card", title: "text-bad" },
  ready: { box: "border-ok-card-line bg-ok-card", title: "text-ok" },
  waiting: { box: "border-line bg-surface", title: "text-muted" },
};
const KEYS = Object.keys(LOOKS) as CardKey[];

const card = "box-border flex min-w-0 flex-[1_1_220px] flex-col gap-1 rounded-2xl border px-[18px] py-4 text-left text-ink no-underline";
const lift = "transition-transform duration-150 hover:-translate-y-0.5 motion-reduce:transition-none";

type StatusCardsProps = { proposals: ProposalSummary[]; filter: ProposalFilter };

/** What needs attention. One proposal opens it; several filter the table below; none is greyed out. */
export function StatusCards({ proposals, filter }: StatusCardsProps) {
  return (
    <section aria-label="Needs your attention" className="flex flex-wrap gap-3">
      {KEYS.map((key) => {
        const inside = proposals.filter((proposal) => proposal.card?.key === key);
        const { box, title } = LOOKS[key];
        const heading = <span className={`text-[13px] font-semibold ${inside.length ? title : "text-muted"}`}>{CARD_TITLES[key]}</span>;
        const line = "text-[15px] leading-snug wrap-anywhere";

        if (inside.length === 0) {
          return (
            <div key={key} className={`${card} border-line bg-surface`}>
              {heading}
              <span className={`${line} text-muted`}>Nothing right now</span>
            </div>
          );
        }
        if (inside.length === 1) {
          return (
            <Link key={key} href={`/proposals/${inside[0].id}`} className={`${card} ${box} ${lift}`}>
              {heading}
              <span className={line}>{inside[0].card?.text}</span>
            </Link>
          );
        }
        const isOn = filter.view === key;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={isOn}
            onClick={() => filter.show(isOn ? "all" : key)}
            className={`${card} ${box} ${lift} ${isOn ? "outline-2 outline-offset-2 outline-current" : ""}`}
          >
            {heading}
            <span className={line}>{inside.length} proposals</span>
          </button>
        );
      })}
    </section>
  );
}
