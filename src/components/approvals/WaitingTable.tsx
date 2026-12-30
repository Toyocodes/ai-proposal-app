"use client";

import { Card } from "@/components/ui/Card";
import { ClientName } from "@/components/ui/ClientName";
import { Pagination } from "@/components/ui/Pagination";
import { StatusPill } from "@/components/ui/StatusPill";
import { Cell, Row, Table } from "@/components/ui/Table";
import { usePagination } from "@/hooks/shared/usePagination";
import { formatMoment, formatWait } from "@/lib/format/dates";
import { firstName } from "@/lib/format/names";
import type { ReviewSummary } from "@/types/review";

/** Every proposal waiting for a decision, longest wait first. */
export function WaitingTable({ reviews }: { reviews: ReviewSummary[] }) {
  const { visible, ...pages } = usePagination(reviews);
  if (reviews.length === 0) {
    return <Card title="Waiting for you" description="You're up to date. We'll email you when someone submits a proposal." />;
  }
  return (
    <section className="overflow-hidden rounded-[20px] border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-[18px]">
        <h2 className="font-heading text-xl font-bold tracking-[-0.01em]">Waiting for you, oldest first</h2>
        <StatusPill tone="info" icon="clock">{`${reviews.length} waiting`}</StatusPill>
      </div>
      <Table label="Proposals waiting for a decision" columns={["Client", "Salesperson", "Price", "Waiting for"]}>
        {visible.map((review) => (
          <Row key={review.id} heading={<ClientName company={review.companyName} client={review.clientName} href={`/approvals/${review.id}`} />}>
            <Cell>
              {review.isOwn ? `${review.salespersonName} (you)` : review.salespersonName}
              {review.reviewer && (
                <div className="mt-1">
                  <StatusPill tone="neutral">
                    {review.reviewer.isYou ? "You are reviewing" : `${firstName(review.reviewer.name)} is reviewing`}
                  </StatusPill>
                </div>
              )}
            </Cell>
            <Cell>
              <strong className="font-semibold">{review.price}</strong>
            </Cell>
            <Cell>
              {formatWait(review.submittedAt)}
              <div className="text-[13px] text-muted">Since {formatMoment(review.submittedAt).replace("Today", "today")}</div>
            </Cell>
          </Row>
        ))}
      </Table>
      <Pagination pages={pages} />
    </section>
  );
}
