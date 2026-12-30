import type { ClaudeNote, Proposal, ProposalDetails, ProposalSection, SectionKey } from "@/types/proposal";
import { PLACEHOLDERS } from "./placeholders";

/** Turns "[price]" into "the price", because the salesperson never sees our placeholders. */
function sayPlainly(text: string): string {
  return PLACEHOLDERS.reduce((result, { token, label }) => {
    const name = token.slice(1, -1);
    const pattern = new RegExp(`(\\b(?:the|your|our|a|this)\\s+)?\\[${name}\\](?:\\s+(?:placeholder|token|marker))?`, "gi");
    return result.replace(pattern, (_, before: string | undefined, at: number) => {
      const startsSentence = at === 0 || /[.!?]\s+$/.test(result.slice(0, at));
      return (before ?? (startsSentence ? "The " : "the ")) + label.toLowerCase();
    });
  }, text.trim());
}

/** Supporting material that was left out is explained here, where its facts would have gone. */
export const LEFT_OUT_SECTION: SectionKey = "proposed_solution";

/** Older proposals saved some notes without a section. */
function guessSection(text: string): SectionKey {
  if (/\b(?:price|pricing|cost)\b/i.test(text)) return "pricing";
  return /\btimeline\b/i.test(text) ? "timeline" : LEFT_OUT_SECTION;
}

type SavedNote = string | { section: SectionKey | null; text: string };

/** Plain wording, always with a section, and no repeats within one. */
export function tidyNotes(notes: SavedNote[]): ClaudeNote[] {
  const tidied = new Map<string, ClaudeNote>();
  for (const saved of notes) {
    const note = typeof saved === "string" ? { section: null, text: saved } : saved;
    const text = sayPlainly(note.text);
    const section = note.section ?? guessSection(text);
    if (text) tidied.set(`${section}:${text}`, { section, text });
  }
  return [...tidied.values()];
}

type Changed = { details: Partial<ProposalDetails>; sections: (ProposalSection & { written_by?: string })[] };

/**
 * The notes that still apply after a save. A section's notes go once it is regenerated, its text is
 * edited, or a detail shown in it changes, such as the price. Confirming a fact changes nothing.
 */
export function notesStillTrue({ claudeNotes, sections: before }: Proposal, { details, sections }: Changed): ClaudeNote[] {
  const changedTokens = PLACEHOLDERS.filter(({ field }) => field in details).map(({ token }) => token);
  return claudeNotes.filter(({ section: key }) => {
    const old = before.find((section) => section.key === key);
    const saved = sections.find((section) => section.key === key);
    const isRewritten = saved && (saved.written_by === "claude" || saved.body !== old?.body);
    return !isRewritten && !changedTokens.some((token) => old?.body.includes(token));
  });
}
