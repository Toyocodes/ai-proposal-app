import "server-only";
import type { ProposalDetails, ProposalSection } from "@/types/proposal";
import { askClaude, type ClaudeResult } from "./askClaude";
import { cleanBody } from "./cleanBody";
import { rewriteSchema } from "./draftSchema";
import { emptyAnswer } from "./explainClaudeError";
import { checkFacts, sourcesFromDetails } from "./factCheck";
import { describeRewrite, SYSTEM_PROMPT } from "./prompts";

type Rewritten = { section: ProposalSection; notes: string[] };

/** Text the salesperson has already accepted. Anything still marked "Check this" isn't accepted yet. */
const acceptedText = ({ body, checks }: ProposalSection) =>
  checks.reduce((text, check) => text.replaceAll(check.text, " "), body);

/** Rewrites one section. Claude is sent that section only, never the other five. */
export async function rewriteSection(
  details: ProposalDetails,
  current: ProposalSection,
  instruction: string,
): Promise<ClaudeResult<Rewritten>> {
  const result = await askClaude({
    system: SYSTEM_PROMPT,
    prompt: describeRewrite(details, { section: current.key, currentText: current.body, instruction }),
    schema: rewriteSchema,
    maxTokens: 3000,
  });
  if (!result.ok) return result;

  const { section: drafted, supporting_material: material, notes_for_salesperson: notes } = result.value;
  const body = cleanBody(current.key, drafted.body, details);
  if (!body) return { ...emptyAnswer(current.key), usage: result.usage };

  const base = sourcesFromDetails(material.fit === "does_not_fit" ? { ...details, supporting_material: "" } : details);
  const accepted = acceptedText(current);
  const checks = checkFacts(
    { ...drafted, body },
    {
      trusted: `${base.trusted}\n${accepted}`,
      background: [
        { text: instruction, reason: "This comes from your instruction. Prices and timelines belong in their own boxes." },
        ...base.background,
      ],
      fields: { ...base.fields, instruction, current_text: accepted },
    },
  );
  return { ok: true, value: { section: { key: current.key, body, checks }, notes }, usage: result.usage };
}
