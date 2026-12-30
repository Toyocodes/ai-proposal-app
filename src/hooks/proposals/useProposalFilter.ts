"use client";

import { useState } from "react";
import type { CardKey, FilterKey, ProposalSummary } from "@/types/proposal";

export type View = "all" | FilterKey | CardKey;

const matches = ({ filters, card }: ProposalSummary, view: View) =>
  view === "all" || card?.key === view || filters.some((filter) => filter === view);

/** Which proposals the table shows: everything, one of the filters, or one status card. */
export function useProposalFilter(proposals: ProposalSummary[]) {
  const [view, setView] = useState<View>("all");
  return {
    view,
    show: setView,
    visible: proposals.filter((proposal) => matches(proposal, view)),
    countOf: (candidate: View) => proposals.filter((proposal) => matches(proposal, candidate)).length,
  };
}

export type ProposalFilter = ReturnType<typeof useProposalFilter>;
