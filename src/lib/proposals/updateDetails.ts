import "server-only";
import { z } from "zod";
import { RouteError } from "@/lib/api/RouteError";
import { formatDay } from "@/lib/format/dates";
import type { Proposal, ProposalDetails, ProposalSection } from "@/types/proposal";
import { canFillInPanel } from "./gapFields";
import { intakeSchema } from "./intakeSchema";
import { PLACEHOLDERS } from "./placeholders";
import { saveEdit } from "./saveEdit";

export const detailsChangeSchema = z.object({
  version: z.int("Reload the page and try again."),
  changes: intakeSchema
    .pick({
      client_name: true,
      client_email: true,
      company_name: true,
      date_of_call: true,
      project_scope: true,
      goals_and_objectives: true,
      recommended_services: true,
      proposed_timeline: true,
      estimated_pricing: true,
    })
    .partial(),
});

export type Changes = z.infer<typeof detailsChangeSchema>["changes"];

const CLIENT_LABELS = {
  client_name: "Client name",
  client_email: "Client email",
  company_name: "Company",
  date_of_call: "Date of call",
} as const;
type ClientField = keyof typeof CLIENT_LABELS;

const show = (field: string, value: string) => (field === "date_of_call" ? formatDay(value) : value);

/** e.g. "Price filled in: 5,000 USD" for the activity list. */
export function describeChanges(changes: Changes, before: ProposalDetails): string {
  return Object.entries(changes)
    .map(([field, value]) => {
      const label =
        PLACEHOLDERS.find((placeholder) => placeholder.field === field)?.label ?? CLIENT_LABELS[field as ClientField];
      if (!value) return `${label} cleared`;
      const verb = before[field as keyof ProposalDetails] ? "changed" : "filled in";
      return value.length > 80 ? `${label} ${verb}` : `${label} ${verb}: ${show(field, value)}`;
    })
    .join("; ");
}

const isWholeWord = (text: string, phrase: string) => {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\d])${escaped}(?![\\p{L}\\d])`, "u").test(text);
};

/** What the old name looks like in the text: the whole of it, or a part that isn't in the new one. */
function findOldName(body: string, before: string, after: string): string | undefined {
  if (isWholeWord(body, before) && !isWholeWord(after, before)) return before;
  return before.split(/\s+/).find((word) => word.length > 3 && !after.includes(word) && isWholeWord(body, word));
}

/** Claude's text may still use the old client details, so those places are marked "Check this". */
function flagOldDetails(proposal: Proposal, changes: Changes): ProposalSection[] {
  const renamed = (["client_name", "company_name", "date_of_call"] as const).filter((field) => changes[field]);
  return proposal.sections.flatMap((section) => {
    let checks = section.checks;
    for (const field of renamed) {
      const before = show(field, proposal.details[field]);
      const after = show(field, changes[field] as string);
      checks = checks.filter(({ text }) => !isWholeWord(after, text));
      const found = field === "date_of_call" ? (section.body.includes(before) ? before : undefined) : findOldName(section.body, before, after);
      if (found && !checks.some(({ text }) => text === found)) {
        const label = CLIENT_LABELS[field].toLowerCase();
        checks = [...checks, { text: found, reason: `The ${label} is now “${after}”. Edit this section if it should change.` }];
      }
    }
    return checks === section.checks ? [] : [{ ...section, checks }];
  });
}

/** Only the answers that are different. Refuses one that Claude has already written into the text. */
export function findChanges(proposal: Proposal, given: Changes): Changes {
  const changes = Object.fromEntries(
    Object.entries(given).filter(([field, value]) => value !== proposal.details[field as keyof ProposalDetails]),
  ) as Changes;
  const written = PLACEHOLDERS.find((placeholder) => placeholder.field in changes && !canFillInPanel(placeholder, proposal));
  if (written) {
    throw new RouteError(422, "in_text", `${written.label} is already written into the draft. Edit that section instead.`);
  }
  return changes;
}

/** Fills a gap or corrects the client's details. Claude isn't called, so it costs nothing. */
export async function updateDetails(actorId: string, proposal: Proposal, version: number, given: Changes) {
  const changes = findChanges(proposal, given);
  if (Object.keys(changes).length === 0) return;
  if (proposal.sections.length === 0) {
    throw new RouteError(409, "no_draft", "Nothing was changed, because this proposal has no draft yet. Generate it first.");
  }
  await saveEdit(proposal, {
    actorId,
    version,
    event: "details_changed",
    message: describeChanges(changes, proposal.details),
    details: changes,
    sections: flagOldDetails(proposal, changes),
  });
}
