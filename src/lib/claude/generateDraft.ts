import "server-only";
import { SECTION_KEYS, type ProposalDetails, type ProposalSection } from "@/types/proposal";
import { askClaude, type ClaudeResult } from "./askClaude";
import { cleanBody } from "./cleanBody";
import { draftSchema } from "./draftSchema";
import { checkFacts } from "./factCheck";
import { describeDetails, SYSTEM_PROMPT } from "./prompts";

type Draft = { sections: ProposalSection[]; notes: string[] };

export async function generateDraft(details: ProposalDetails): Promise<ClaudeResult<Draft>> {
  const result = await askClaude({
    system: SYSTEM_PROMPT,
    prompt: `${describeDetails(details)}\n\nWrite all six sections of the proposal.`,
    schema: draftSchema,
    maxTokens: 8000,
  });
  if (!result.ok) return result;

  const sections = SECTION_KEYS.map((key) => {
    const drafted = result.value.sections[key];
    const body = cleanBody(key, drafted.body, details);
    return { key, body, checks: checkFacts({ ...drafted, body }, details) };
  });
  const empty = sections.find(({ body }) => !body);
  if (empty) {
    return { ok: false, reason: "empty_section", detail: `Claude left ${empty.key} empty.`, usage: result.usage };
  }
  const notes = result.value.notes_for_salesperson.map((note) => note.trim()).filter(Boolean).slice(0, 5);
  return { ok: true, value: { sections, notes }, usage: result.usage };
}
