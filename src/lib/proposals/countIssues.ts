import type { ProposalDetails, ProposalSection } from "@/types/proposal";
import { findGaps } from "./findGaps";

/** Everything that has to be resolved before a manager can see the proposal. */
export function countIssues(details: ProposalDetails, sections: ProposalSection[]) {
  return {
    gaps: findGaps(details).length,
    checks: sections.reduce((total, section) => total + section.checks.length, 0),
  };
}

export function statusFor(details: ProposalDetails, sections: ProposalSection[]): "draft" | "needs_input" {
  const { gaps, checks } = countIssues(details, sections);
  return gaps + checks > 0 ? "needs_input" : "draft";
}
