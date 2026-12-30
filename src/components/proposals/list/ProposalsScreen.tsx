"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { PageHeader } from "@/components/ui/PageHeader";
import { useProposalFilter } from "@/hooks/proposals/useProposalFilter";
import { useProposals } from "@/hooks/proposals/useProposals";
import type { ProposalSummary } from "@/types/proposal";
import { ProposalsTable } from "./ProposalsTable";
import { StatusCards } from "./StatusCards";

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

function headline(proposals?: ProposalSummary[]) {
  if (!proposals) return "Your proposals, newest first.";
  if (proposals.length === 0) return "Turn your call notes into a proposal.";
  const waiting = proposals.filter(({ filters }) => filters.includes("needs_you")).length;
  if (waiting === 0) return "Nothing needs you right now.";
  return `${WORDS[waiting] ?? waiting} ${waiting === 1 ? "proposal needs" : "proposals need"} you today.`;
}

export function ProposalsScreen({ greeting }: { greeting: string }) {
  const { data, error, isPending, isFetching, refetch } = useProposals();
  const filter = useProposalFilter(data ?? []);
  return (
    <>
      <PageHeader title={greeting} description={headline(data)} />
      {isPending && <Card title="All proposals" description="Loading your proposals…" />}
      {error && (
        <Card>
          <ErrorNotice error={error} />
          <Button className="self-start" icon="refresh" busy={isFetching} onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      )}
      {data?.length === 0 && (
        <Card title="All proposals" description="You don't have any yet. Choose New proposal to write your first." />
      )}
      {data && data.length > 0 && (
        <>
          <StatusCards proposals={data} filter={filter} />
          <ProposalsTable filter={filter} />
        </>
      )}
    </>
  );
}
