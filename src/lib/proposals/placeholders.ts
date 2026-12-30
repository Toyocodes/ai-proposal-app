import type { FactCheck, ProposalDetails, SectionKey } from "@/types/proposal";

/**
 * Details that may be blank on the form. Claude writes the token, and the app shows the
 * salesperson's exact words in its place, or a "missing" marker if there are none.
 */
export const PLACEHOLDERS = [
  { token: "[project scope]", field: "project_scope", label: "Project scope", section: "proposed_solution", fallback: "Project scope: [project scope]" },
  { token: "[goals]", field: "goals_and_objectives", label: "Goals", section: "introduction", fallback: "Your goals: [goals]" },
  { token: "[deliverables]", field: "recommended_services", label: "Deliverables", section: "deliverables", fallback: "You can expect: [deliverables]" },
  { token: "[timeline]", field: "proposed_timeline", label: "Timeline", section: "timeline", fallback: "We estimate this project can be completed within [timeline]." },
  { token: "[price]", field: "estimated_pricing", label: "Price", section: "pricing", fallback: "The estimated cost for this engagement is [price]." },
] as const satisfies {
  token: string;
  field: keyof ProposalDetails;
  label: string;
  section: SectionKey;
  /** Added by the app if the section should have the token but Claude left it out. */
  fallback: string;
}[];

export type Placeholder = (typeof PLACEHOLDERS)[number];

/** Claude never writes these two, even when they are filled in. */
export const ALWAYS_PLACEHOLDER: readonly Placeholder["field"][] = ["proposed_timeline", "estimated_pricing"];

export type TextPart = { kind: "text" | "filled" | "missing"; text: string };

/** Splits a section's text so each token can be shown as its value or as missing. */
export function fillPlaceholders(text: string, details: ProposalDetails): TextPart[] {
  return text
    .split(/(\[[a-z ]+\])/)
    .filter(Boolean)
    .map((part) => {
      const placeholder = PLACEHOLDERS.find(({ token }) => token === part);
      if (!placeholder) return { kind: "text", text: part };
      const value = details[placeholder.field].trim();
      return value
        ? { kind: "filled", text: value }
        : { kind: "missing", text: `${placeholder.label.toLowerCase()} missing` };
    });
}

/** Accepts "[Price]" as "[price]". */
export function tidyTokens(text: string): string {
  return text.replace(/\[[^\]\n]+\]/g, (token) => {
    const lower = token.toLowerCase();
    return PLACEHOLDERS.some((placeholder) => placeholder.token === lower) ? lower : token;
  });
}

/** Tokens a section has to keep, so the text and the panel can't disagree. */
export function missingTokens(key: SectionKey, text: string, details: ProposalDetails): Placeholder[] {
  return PLACEHOLDERS.filter(
    ({ section, field, token }) =>
      section === key && (ALWAYS_PLACEHOLDER.includes(field) || !details[field].trim()) && !text.includes(token),
  );
}

/** Square brackets that aren't one of our tokens, e.g. "[start date]". */
export function findUnfinishedBlanks(text: string): FactCheck[] {
  const found = new Set(text.match(/\[[^\]\n]+\]/g));
  return [...found]
    .filter((blank) => !PLACEHOLDERS.some(({ token }) => token === blank))
    .map((blank) => ({ text: blank, reason: "This is an unfinished blank in the text." }));
}

/** The same text as one string, for the PDF. */
export const fillText = (text: string, details: ProposalDetails) =>
  fillPlaceholders(text, details).map((part) => part.text).join("");
