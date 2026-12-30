"use client";

import { ClientName } from "@/components/ui/ClientName";
import { Pagination } from "@/components/ui/Pagination";
import { StatusPill } from "@/components/ui/StatusPill";
import { Cell, Row, Table } from "@/components/ui/Table";
import { usePagination } from "@/hooks/shared/usePagination";
import type { ProposalFilter } from "@/hooks/proposals/useProposalFilter";
import { formatMoment } from "@/lib/format/dates";
import { CARD_TITLES } from "@/lib/proposals/cardTitles";
import { FilterButtons } from "./FilterButtons";

export function ProposalsTable({ filter }: { filter: ProposalFilter }) {
  const { visible, ...pages } = usePagination(filter.visible, filter.view);
  const card = filter.view in CARD_TITLES ? CARD_TITLES[filter.view as keyof typeof CARD_TITLES] : null;
  return (
    <section className="overflow-hidden rounded-[20px] border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-[18px]">
        <h2 className="font-heading text-xl font-bold tracking-[-0.01em]">{card ?? "All proposals"}</h2>
        <FilterButtons filter={filter} />
      </div>
      {visible.length === 0 ? (
        <p role="status" className="border-t border-line px-5 py-6 text-muted">
          No proposals here right now.
        </p>
      ) : (
        <Table label="Proposals" columns={["Client", "Status", "Next step", "Updated"]}>
          {visible.map(({ id, companyName, clientName, status, nextStep, updatedAt }) => (
            <Row key={id} heading={<ClientName company={companyName} client={clientName} href={`/proposals/${id}`} />}>
              <Cell>
                <StatusPill tone={status.tone}>{status.label}</StatusPill>
              </Cell>
              <Cell>{nextStep}</Cell>
              <Cell muted>{formatMoment(updatedAt)}</Cell>
            </Row>
          ))}
        </Table>
      )}
      <Pagination pages={pages} />
    </section>
  );
}
