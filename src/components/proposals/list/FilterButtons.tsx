import type { ProposalFilter, View } from "@/hooks/proposals/useProposalFilter";

const FILTERS: { view: View; label: string }[] = [
  { view: "all", label: "All" },
  { view: "needs_you", label: "Needs you" },
  { view: "with_manager", label: "With manager" },
  { view: "sent", label: "Sent" },
];

export function FilterButtons({ filter }: { filter: ProposalFilter }) {
  return (
    <div role="group" aria-label="Filter proposals" className="flex flex-wrap gap-1.5">
      {FILTERS.map(({ view, label }) => {
        const isOn = filter.view === view;
        return (
          <button
            key={view}
            type="button"
            aria-pressed={isOn}
            onClick={() => filter.show(view)}
            className={`min-h-11 rounded-full border px-[15px] text-sm font-semibold ${
              isOn ? "border-primary bg-primary text-on-primary" : "border-control-line bg-surface text-ink"
            }`}
          >
            {label} ({filter.countOf(view)})
          </button>
        );
      })}
    </div>
  );
}
