"use client";

import { ClientName } from "@/components/ui/ClientName";
import { Pagination } from "@/components/ui/Pagination";
import { StatusPill } from "@/components/ui/StatusPill";
import { Cell, Row, Table } from "@/components/ui/Table";
import { usePagination } from "@/hooks/shared/usePagination";
import { formatMoment } from "@/lib/format/dates";
import { firstName } from "@/lib/format/names";
import type { ReviewSummary } from "@/types/review";

function Outcome({ review }: { review: ReviewSummary }) {
  if (review.isCancelled) return <StatusPill tone="neutral">Taken back to edit</StatusPill>;
  if (review.notEmailed) return <StatusPill tone="bad">{`${firstName(review.salespersonName)} wasn't emailed`}</StatusPill>;
  return review.decision === "approved" ? (
    <StatusPill tone="ok">Approved</StatusPill>
  ) : (
    <StatusPill tone="warn">Changes requested</StatusPill>
  );
}

/** The latest 50 decisions by any manager. */
export function DecidedTable({ reviews }: { reviews: ReviewSummary[] }) {
  const { visible, ...pages } = usePagination(reviews);
  return (
    <section className="overflow-hidden rounded-[20px] border border-line bg-surface">
      <h2 className="px-5 py-[18px] font-heading text-xl font-bold tracking-[-0.01em]">Recent decisions</h2>
      <Table label="Recent decisions" columns={["Client", "Decision", "Decided by", "When"]}>
        {visible.map((review) => (
          <Row key={review.id} heading={<ClientName company={review.companyName} client={review.clientName} href={`/approvals/${review.id}`} />}>
            <Cell>
              <Outcome review={review} />
            </Cell>
            <Cell>{review.decidedByName}</Cell>
            <Cell muted>{review.decidedAt && formatMoment(review.decidedAt)}</Cell>
          </Row>
        ))}
      </Table>
      <Pagination pages={pages} />
    </section>
  );
}
