"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useProposals } from "@/hooks/proposals/useProposals";
import { ProposalsTable } from "./ProposalsTable";

export function ProposalsList() {
  const { data, error, isPending, isFetching, refetch } = useProposals();

  if (isPending) return <Card title="All proposals" description="Loading your proposals…" />;
  if (!data) {
    return (
      <Card title="All proposals">
        <Alert tone="bad">We couldn&apos;t load your proposals. {error?.message}</Alert>
        <Button className="self-start" icon="refresh" busy={isFetching} onClick={() => refetch()}>
          Try again
        </Button>
      </Card>
    );
  }
  if (data.length === 0) {
    return <Card title="All proposals" description="You don't have any yet. Choose New proposal to write your first." />;
  }
  return <ProposalsTable proposals={data} />;
}
