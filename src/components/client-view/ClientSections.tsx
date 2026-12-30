import { ProposalBody } from "@/components/proposals/shared/ProposalBody";
import { SECTION_TITLES } from "@/lib/proposals/sectionTitles";
import type { Snapshot } from "@/types/review";

export function ClientSections({ snapshot: { sections, details, salesperson_name } }: { snapshot: Snapshot }) {
  return sections.map(({ key, body }) => (
    <section key={key} className="flex flex-wrap gap-x-8 gap-y-2.5 border-t border-line py-7 first:border-t-0">
      <h2 className="flex-[1_1_200px] font-heading text-[22px] leading-[1.2] font-bold tracking-[-0.01em]">{SECTION_TITLES[key]}</h2>
      <div className="flex min-w-0 flex-[3_1_420px] flex-col gap-3">
        <ProposalBody body={body} details={details} />
        {key === "next_steps" && (
          <p className="mt-2 text-[17px] leading-[1.6]">
            Warm regards,
            <br />
            {salesperson_name}
            <br />
            Koya Talent
          </p>
        )}
      </div>
    </section>
  ));
}
