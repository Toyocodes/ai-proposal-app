"use client";

import { BackLink } from "@/components/ui/BackLink";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { PageHeader } from "@/components/ui/PageHeader";
import { useProposal } from "@/hooks/proposal/useProposal";
import { formatDay, formatMoment } from "@/lib/format/dates";
import type { Proposal } from "@/types/proposal";
import { ActivityList } from "../shared/ActivityList";
import { NoDraftPanel } from "./NoDraftPanel";
import { ProposalEditor } from "./ProposalEditor";

export function ProposalScreen({ initial }: { initial: Proposal }) {
  const { data: proposal, error } = useProposal(initial);
  const { client_name, company_name, date_of_call } = proposal.details;

  return (
    <>
      <BackLink href="/proposals">My proposals</BackLink>
      <PageHeader
        title={company_name}
        description={`For ${client_name}. Call on ${formatDay(date_of_call)}. Last saved: ${formatMoment(proposal.updatedAt)}.`}
      />
      <ErrorNotice error={error} />
      {proposal.sections.length > 0 ? (
        <ProposalEditor proposal={proposal} />
      ) : (
        <>
          <NoDraftPanel proposal={proposal} />
          <ActivityList activity={proposal.activity} />
        </>
      )}
    </>
  );
}
