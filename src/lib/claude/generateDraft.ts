import "server-only";
import { SECTION_KEYS, type ClaudeNote, type ProposalDetails, type ProposalSection } from "@/types/proposal";
import { LEFT_OUT_SECTION, tidyNotes } from "@/lib/proposals/claudeNotes";
import { askClaude, type ClaudeResult } from "./askClaude";
import { cleanBody } from "./cleanBody";
import { draftSchema } from "./draftSchema";
import { emptyAnswer } from "./explainClaudeError";
import { checkFacts, sourcesFromDetails } from "./factCheck";
import { describeDetails, SYSTEM_PROMPT } from "./prompts";

type Draft = { sections: ProposalSection[]; notes: ClaudeNote[] };

const LEFT_OUT = "Your supporting material doesn't match this client's needs or scope, so it was left out.";

export async function generateDraft(details: ProposalDetails): Promise<ClaudeResult<Draft>> {
  const result = await askClaude({
    system: SYSTEM_PROMPT,
    prompt: `${describeDetails(details)}\n\nWrite all six sections of the proposal.`,
    schema: draftSchema,
    maxTokens: 8000,
  });
  if (!result.ok) return result;

  const { sections: drafted, supporting_material: material, notes_for_salesperson } = result.value;
  // If Claude says the notes don't fit, anything it still took from them is flagged.
  const leftOut = material.fit === "does_not_fit" && details.supporting_material.trim() !== "";
  const sources = sourcesFromDetails(leftOut ? { ...details, supporting_material: "" } : details);

  const sections = SECTION_KEYS.map((key) => {
    const body = cleanBody(key, drafted[key].body, details);
    return { key, body, checks: checkFacts({ ...drafted[key], body }, sources) };
  });
  const empty = sections.find(({ body }) => !body);
  if (empty) return { ...emptyAnswer(empty.key), usage: result.usage };

  // The salesperson is always told when their notes weren't used, even if Claude forgets to say so.
  const note = material.left_out_note.trim() || (leftOut ? LEFT_OUT : "");
  const notes = tidyNotes([
    { section: LEFT_OUT_SECTION, text: note },
    ...notes_for_salesperson.map(({ section, note: text }) => ({ section, text })),
  ]).slice(0, 6);
  return { ok: true, value: { sections, notes }, usage: result.usage };
}
