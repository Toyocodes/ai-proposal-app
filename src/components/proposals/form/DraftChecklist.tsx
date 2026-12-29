import { Icon } from "@/components/ui/Icon";
import type { ProposalDetails } from "@/types/proposal";

type Item = { label: string; fields: (keyof ProposalDetails)[]; blank: string };

const items: Item[] = [
  { label: "Client details", fields: ["client_name", "client_email", "company_name", "date_of_call"], blank: "To fill in" },
  { label: "Needs and scope", fields: ["client_needs_summary", "project_scope"], blank: "To fill in" },
  { label: "Goals and deliverables", fields: ["goals_and_objectives", "recommended_services"], blank: "To fill in" },
  { label: "Timeline", fields: ["proposed_timeline"], blank: "Not agreed yet" },
  { label: "Price", fields: ["estimated_pricing"], blank: "Not agreed yet" },
];

export function DraftChecklist({ details }: { details: ProposalDetails }) {
  return (
    <ul className="flex flex-col gap-[13px]">
      {items.map(({ label, fields, blank }) => {
        const done = fields.every((field) => details[field].trim());
        return (
          <li key={label} className="flex items-center gap-[11px] text-[15px]">
            {done ? (
              <span className="flex size-6 flex-none items-center justify-center rounded-full bg-ok-bg text-ok">
                <Icon name="check" size={13} strokeWidth={2.2} />
              </span>
            ) : (
              <span className="box-border size-6 flex-none rounded-full border-2 border-dashed border-warn" />
            )}
            <span>{label}</span>
            {done ? (
              <span className="sr-only">done</span>
            ) : (
              <span className="ml-auto text-[13px] font-semibold text-warn">{blank}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
