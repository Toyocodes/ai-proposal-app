import type { ProposalDetails } from "@/types/proposal";
import { PLACEHOLDERS, type Placeholder } from "./placeholders";

export type Gap = Pick<Placeholder, "field" | "label">;

/** Only the details that can be missing. */
export type GapDetails = Pick<ProposalDetails, Placeholder["field"]>;

/**
 * The one place that decides what is missing. The screen and every server check use it,
 * so they can't disagree.
 */
export function findGaps(details: GapDetails): Gap[] {
  return PLACEHOLDERS.filter(({ field }) => !details[field].trim()).map(({ field, label }) => ({ field, label }));
}
