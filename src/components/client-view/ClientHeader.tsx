import { DownloadPdfButton } from "@/components/ui/DownloadPdfButton";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { formatDay, formatLagosDay } from "@/lib/format/dates";
import type { SharedProposal } from "@/types/shared";

function Highlight({ label, children }: { label: string; children: string }) {
  return (
    <div className="flex min-w-0 flex-[1_1_180px] flex-col gap-[3px]">
      <dt className="text-sm text-bright-muted">{label}</dt>
      <dd className="font-heading text-[28px] leading-[1.1] font-bold tracking-[-0.02em] wrap-anywhere">{children}</dd>
    </div>
  );
}

export function ClientHeader({ token, proposal }: { token: string; proposal: SharedProposal }) {
  const { details, salesperson_name } = proposal.snapshot;
  return (
    <div className="bg-hero text-bright-ink">
      <div className="mx-auto box-border flex max-w-[1040px] flex-col gap-14 px-[clamp(16px,4vw,40px)] pt-6 pb-10">
        <header className="flex flex-wrap items-center justify-between gap-3.5">
          <Logo name="Koya Talent" tone="bright" />
          <div className="flex flex-wrap items-center gap-2.5">
            <ThemeToggle />
            <DownloadPdfButton path={`/api/public/${token}/pdf`} variant="bright" />
          </div>
        </header>
        <div className="flex flex-col gap-4">
          <h1 className="max-w-[800px] font-heading text-[clamp(38px,5.4vw,68px)] leading-none font-bold tracking-[-0.04em] text-balance wrap-anywhere">
            A proposal for {details.company_name}
          </h1>
          <p className="text-[17px] leading-normal text-bright-muted">
            For {details.client_name}. Prepared by {salesperson_name}.
            <br />
            Date of call: {formatDay(details.date_of_call)}. Prepared: {formatLagosDay(proposal.approvedAt)}.
          </p>
        </div>
        <dl className="flex flex-wrap gap-5 border-t-2 border-bright-ink pt-6">
          <Highlight label="Timeline">{details.proposed_timeline}</Highlight>
          <Highlight label="Estimated cost">{details.estimated_pricing}</Highlight>
        </dl>
      </div>
    </div>
  );
}
