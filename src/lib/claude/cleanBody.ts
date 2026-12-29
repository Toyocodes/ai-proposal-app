import { ALWAYS_PLACEHOLDER, PLACEHOLDERS } from "@/lib/proposals/placeholders";
import type { ProposalDetails, SectionKey } from "@/types/proposal";

/** Removes stray formatting, and adds any placeholder Claude should have written but didn't. */
export function cleanBody(key: SectionKey, body: string, details: ProposalDetails): string {
  const text = body
    .replace(/\r\n/g, "\n")
    .replace(/^#+\s*/gm, "")
    .replace(/\*\*/g, "")
    .replace(/^[-•]\s+/gm, "")
    .replace(/\[[^\]\n]+\]/g, (token) => {
      const lower = token.toLowerCase();
      return PLACEHOLDERS.some((placeholder) => placeholder.token === lower) ? lower : token;
    })
    .trim();
  if (!text) return "";

  const missing = PLACEHOLDERS.filter(
    ({ section, field, token }) =>
      section === key && (ALWAYS_PLACEHOLDER.includes(field) || !details[field].trim()) && !text.includes(token),
  );
  return [text, ...missing.map(({ fallback }) => fallback)].join("\n\n");
}
