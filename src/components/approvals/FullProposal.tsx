import { ProposalBody } from "@/components/proposals/shared/ProposalBody";
import { formatDay, formatLagosDay } from "@/lib/format/dates";
import { SECTION_TITLES } from "@/lib/proposals/sectionTitles";
import type { Review } from "@/types/review";

/** The exact text the client will get, from the frozen copy. */
export function FullProposal({ review }: { review: Review }) {
  const { details, sections, salesperson_name } = review.snapshot;
  const prepared = review.decision === "approved" && review.decidedAt ? formatLagosDay(review.decidedAt) : "Set when approved";
  return (
    <section className="flex flex-col gap-6 rounded-[20px] border border-line bg-surface p-7 max-[480px]:p-5">
      <div className="flex flex-col gap-1.5">
        <h2 className="font-heading text-[22px] font-bold tracking-[-0.01em]">Full proposal</h2>
        <p className="text-sm leading-normal text-muted wrap-anywhere">
          For {details.client_name} ({details.client_email}). Prepared by {salesperson_name}. Date of call:{" "}
          {formatDay(details.date_of_call)}. Prepared: {prepared}.
        </p>
      </div>
      {sections.map(({ key, body }) => (
        <div key={key} className="flex flex-col gap-2">
          <h3 className="font-heading text-lg font-bold">{SECTION_TITLES[key]}</h3>
          <ProposalBody body={body} details={details} />
        </div>
      ))}
    </section>
  );
}
