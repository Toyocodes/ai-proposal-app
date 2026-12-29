"use client";

import { Alert } from "@/components/ui/Alert";
import { BackLink } from "@/components/ui/BackLink";
import { PageHeader } from "@/components/ui/PageHeader";
import { TwoColumns } from "@/components/ui/TwoColumns";
import { useProposal } from "@/hooks/proposal/useProposal";
import { formatDay, formatMoment } from "@/lib/format/dates";
import type { Proposal } from "@/types/proposal";
import { ClaudeNotes } from "./ClaudeNotes";
import { DraftDocument } from "./DraftDocument";
import { NoDraftPanel } from "./NoDraftPanel";
import { ReadinessPanel } from "./ReadinessPanel";

export function ProposalScreen({ initial }: { initial: Proposal }) {
  const { data: proposal, isError } = useProposal(initial);
  const { client_name, company_name, date_of_call } = proposal.details;

  return (
    <>
      <BackLink href="/proposals">My proposals</BackLink>
      <PageHeader
        title={company_name}
        description={`For ${client_name}. Call on ${formatDay(date_of_call)}. Last saved: ${formatMoment(proposal.updatedAt)}.`}
      />
      {isError && <Alert tone="warn">We couldn&apos;t refresh this page, so it may be out of date. Reload to try again.</Alert>}
      {proposal.sections.length === 0 ? (
        <NoDraftPanel proposal={proposal} />
      ) : (
        <TwoColumns
          sideFirst
          side={
            <>
              <ReadinessPanel proposal={proposal} />
              <ClaudeNotes notes={proposal.claudeNotes} />
            </>
          }
        >
          <DraftDocument proposal={proposal} />
        </TwoColumns>
      )}
    </>
  );
}
