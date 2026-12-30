"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { PageHeader } from "@/components/ui/PageHeader";
import { useApprovals } from "@/hooks/approvals/useApprovals";
import { DecidedTable } from "./DecidedTable";
import { WaitingTable } from "./WaitingTable";

function headline(waiting?: number) {
  if (waiting === undefined) return undefined;
  if (waiting === 0) return "Nothing to review right now.";
  return waiting === 1 ? "You have one proposal to review." : `You have ${waiting} proposals to review.`;
}

export function ApprovalsScreen({ greeting }: { greeting: string }) {
  const { data, error, isPending, isFetching, refetch } = useApprovals();
  return (
    <>
      <PageHeader title={greeting} description={headline(data?.waiting.length)} note="Nothing goes to a client until you approve it." />
      {isPending && <Card title="Waiting for you" description="Loading…" />}
      {error && (
        <Card>
          <ErrorNotice error={error} />
          <Button className="self-start" icon="refresh" busy={isFetching} onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      )}
      {data && <WaitingTable reviews={data.waiting} />}
      {data && data.decided.length > 0 && <DecidedTable reviews={data.decided} />}
    </>
  );
}
