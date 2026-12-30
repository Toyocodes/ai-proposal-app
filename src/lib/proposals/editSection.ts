import "server-only";
import { RouteError } from "@/lib/api/RouteError";
import { simplify } from "@/lib/text/simplify";
import type { FactCheck, Proposal, ProposalSection } from "@/types/proposal";
import { findUnfinishedBlanks, missingTokens, tidyTokens } from "./placeholders";
import { saveEdit } from "./saveEdit";
import { SECTION_TITLES } from "./sectionTitles";
import { isBoxSection, livesInBox } from "./sentence";
import { describeChanges, findChanges, type Changes } from "./updateDetails";

/** A flag stays until its words are gone from the text, or someone confirms it. */
function remainingChecks({ body, checks }: ProposalSection, newBody: string): FactCheck[] {
  const contains = (text: string, words: string) => simplify(text).includes(simplify(words));
  const kept = checks.filter(({ text }) => contains(newBody, text) || !contains(body, text));
  const blanks = findUnfinishedBlanks(newBody).filter((blank) => !kept.some(({ text }) => text === blank.text));
  return [...kept, ...blanks];
}

/** Saves text the salesperson typed, and any detail they changed with it, such as the price. */
export async function editSection(
  actorId: string,
  proposal: Proposal,
  version: number,
  section: ProposalSection,
  { text, details }: { text: string; details: Changes },
) {
  const body = tidyTokens(text.replace(/\r\n/g, "\n")).trim();
  const changes = findChanges(proposal, details);
  const isNewText = body !== section.body;
  if (!isNewText && Object.keys(changes).length === 0) return;

  // "Timeline edited" would read as if the timeline itself had changed.
  const title = SECTION_TITLES[section.key] + (isBoxSection(section.key) ? " wording" : "");
  const [missing] = missingTokens(section.key, body, { ...proposal.details, ...changes });
  if (missing) {
    throw new RouteError(422, "token_removed", `This wasn't saved. ${livesInBox(missing)}`);
  }
  await saveEdit(proposal, {
    actorId,
    version,
    event: "section_edited",
    message: [isNewText && `${title} edited`, describeChanges(changes, proposal.details)].filter(Boolean).join("; "),
    details: changes,
    sections: isNewText ? [{ ...section, body, checks: remainingChecks(section, body) }] : [],
  });
}

/** Records that the salesperson has checked a flagged fact, and removes the flag. */
export async function confirmCheck(
  actorId: string,
  proposal: Proposal,
  version: number,
  section: ProposalSection,
  text: string,
) {
  const checks = section.checks.filter((check) => check.text !== text);
  if (checks.length === section.checks.length) return;
  await saveEdit(proposal, {
    actorId,
    version,
    event: "check_confirmed",
    message: `Fact confirmed in ${SECTION_TITLES[section.key]}: “${text}”`,
    sections: [{ ...section, checks }],
  });
}
