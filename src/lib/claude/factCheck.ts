import { formatDay } from "@/lib/format/dates";
import { PLACEHOLDERS } from "@/lib/proposals/placeholders";
import type { FactCheck, ProposalDetails } from "@/types/proposal";
import { SOURCE_FIELDS, type DraftedSection } from "./draftSchema";
import { findNumbers } from "./numbers";

const LINK = /\b(?:https?:\/\/|www\.)[^\s)]+|\b[\w.+-]+@[\w-]+\.[\w.-]+\w|\b[\w-]+\.(?:com|org|net|io|co|app|dev|ng)\b(?:\/[^\s)]*)?/gi;
const NAMED_DAY =
  /\b(?:January|February|March|April|June|July|August|September|October|November|December|(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|(?<=\b(?:[Ii]n|[Bb]y|[Bb]efore|[Uu]ntil|[Ff]rom|[Dd]uring|[Ee]arly|[Ll]ate|[Mm]id) )May|May(?= \d))\b/g;
const VAGUE_TIME = /\b(?:(?:a )?(?:few|couple of)|several|within (?:a|an|the)|in the (?:next|coming)) (?:\w+ )?(?:hour|day|week|month|quarter|year)s?\b/gi;

/** So that "WhatsApp’s  daily" and "whatsapp's daily" count as the same words. */
const simplify = (text: string) =>
  text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();

/**
 * Finds anything specific in a section that the salesperson didn't provide. It covers numbers,
 * amounts, dates, percentages, links and quotes. It can't judge names or vague claims, which is
 * why a manager still reads every proposal.
 */
export function checkFacts(section: DraftedSection, details: ProposalDetails): FactCheck[] {
  let text = section.body.replace(/^\s*\d+[.)]\s+/gm, "");
  for (const { token } of PLACEHOLDERS) text = text.replaceAll(token, " ");

  const form = SOURCE_FIELDS.filter((field) => field !== "supporting_material")
    .map((field) => (field === "date_of_call" ? formatDay(details[field]) : details[field]))
    .join("\n");
  const everything = `${form}\n${details.supporting_material}`;
  const inForm = findNumbers(form);
  const inEverything = findNumbers(everything);
  const mentioned = simplify(everything);

  const checks = new Map<string, string>();
  const flag = (found: string, reason: string) => {
    if (!checks.has(found)) checks.set(found, reason);
  };

  for (const { text: found, value, kind } of findNumbers(text)) {
    // An amount or duration in pasted notes may belong to another client, so the form must have it.
    const strict = kind === "money" || kind === "duration";
    const known = (strict ? inForm : inEverything).some(
      (source) => source.value === value && (kind === "plain" || source.kind === kind),
    );
    if (known) continue;
    if (strict && inEverything.some((source) => source.value === value)) {
      flag(found, "This comes from the supporting material. Make sure it's about this client.");
    } else flag(found, "This isn't in your notes.");
  }
  for (const pattern of [LINK, NAMED_DAY, VAGUE_TIME]) {
    for (const [found] of text.matchAll(pattern)) {
      if (!mentioned.includes(simplify(found))) flag(found, "This isn't in your notes.");
    }
  }
  for (const [found] of text.matchAll(/\[[^\]\n]+\]/g)) flag(found, "This is an unfinished blank in the text.");
  for (const { claim, field, quote } of section.sources) {
    if (!quote.trim() || !simplify(details[field]).includes(simplify(quote))) {
      flag(claim, "Claude gave a source for this, but it isn't in your notes.");
    }
  }
  return [...checks].map(([found, reason]) => ({ text: found, reason }));
}
