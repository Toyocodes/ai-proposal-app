import Link from "next/link";
import { StatusPill } from "@/components/ui/StatusPill";
import type { Tone } from "@/components/ui/tones";
import { formatMoment } from "@/lib/format/dates";
import { STATUS_DISPLAY } from "@/lib/proposals/statusDisplay";
import type { ProposalSummary } from "@/types/proposal";

function displayStatus({ isWriting, hasProblem, status }: ProposalSummary): { tone: Tone; label: string } {
  if (isWriting) return { tone: "info", label: "Claude is writing" };
  if (hasProblem && status === "draft") return { tone: "bad", label: "Draft failed" };
  return STATUS_DISPLAY[status];
}

const heading = "border-b border-line px-5 py-3 text-[13px] font-semibold text-muted";
const cell = "border-b border-line px-5 py-3.5 group-last:border-b-0";

// Phase 8 adds the next step column, filters and status cards.
export function ProposalsTable({ proposals }: { proposals: ProposalSummary[] }) {
  return (
    <section className="overflow-hidden rounded-[20px] border border-line bg-surface">
      <h2 className="px-5 py-[18px] font-heading text-xl font-bold tracking-[-0.01em]">All proposals</h2>
      <div className="overflow-x-auto border-t border-line">
        <table className="w-full border-separate border-spacing-0 text-left text-[15px]">
          <thead>
            <tr>
              <th scope="col" className={heading}>Client</th>
              <th scope="col" className={heading}>Status</th>
              <th scope="col" className={heading}>Updated</th>
            </tr>
          </thead>
          <tbody>
            {proposals.map((proposal) => {
              const { tone, label } = displayStatus(proposal);
              return (
                <tr key={proposal.id} className="group">
                  <th scope="row" className={`${cell} font-normal`}>
                    <Link href={`/proposals/${proposal.id}`} className="font-semibold text-ink no-underline hover:underline">
                      {proposal.companyName}
                    </Link>
                    <div className="text-[13px] text-muted">{proposal.clientName}</div>
                  </th>
                  <td className={cell}>
                    <StatusPill tone={tone}>{label}</StatusPill>
                  </td>
                  <td className={`${cell} whitespace-nowrap text-muted`}>{formatMoment(proposal.updatedAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
