import { missingTokens, tidyTokens } from "@/lib/proposals/placeholders";
import type { ProposalDetails, SectionKey } from "@/types/proposal";

/** Removes stray formatting, and adds any placeholder Claude should have written but didn't. */
export function cleanBody(key: SectionKey, body: string, details: ProposalDetails): string {
  const text = tidyTokens(
    body
      .replace(/\r\n/g, "\n")
      .replace(/^#+\s*/gm, "")
      .replace(/\*\*/g, "")
      .replace(/^[-•]\s+/gm, ""),
  ).trim();
  if (!text) return "";
  return [text, ...missingTokens(key, text, details).map(({ fallback }) => fallback)].join("\n\n");
}
