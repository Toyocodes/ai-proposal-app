import type { Proposal } from "@/types/proposal";
import { ALWAYS_PLACEHOLDER, PLACEHOLDERS, type Placeholder } from "./placeholders";

/** True if the answer is blank or shows in the draft through its token, so typing updates the text. */
export function canFillInPanel({ field, token }: Placeholder, { details, sections }: Pick<Proposal, "details" | "sections">) {
  return (
    ALWAYS_PLACEHOLDER.includes(field) || !details[field].trim() || sections.some(({ body }) => body.includes(token))
  );
}

/** The inputs in the "details to fill in" panel. Timeline and price are always there. */
export const panelFields = (proposal: Pick<Proposal, "details" | "sections">) =>
  PLACEHOLDERS.filter((placeholder) => canFillInPanel(placeholder, proposal));
