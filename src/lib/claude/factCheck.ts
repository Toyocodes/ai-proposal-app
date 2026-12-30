import { formatDay } from "@/lib/format/dates";
import { findUnfinishedBlanks, PLACEHOLDERS } from "@/lib/proposals/placeholders";
import { simplify } from "@/lib/text/simplify";
import type { FactCheck, ProposalDetails } from "@/types/proposal";
import { SOURCE_FIELDS, type DraftedSection } from "./draftSchema";
import { findNumbers } from "./numbers";

const LINK = /\b(?:https?:\/\/|www\.)[^\s)]+|\b[\w.+-]+@[\w-]+\.[\w.-]+\w|\b[\w-]+\.(?:com|org|net|io|co|app|dev|ng)\b(?:\/[^\s)]*)?/gi;
const NAMED_DAY =
  /\b(?:January|February|March|April|June|July|August|September|October|November|December|(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|(?<=\b(?:[Ii]n|[Bb]y|[Bb]efore|[Uu]ntil|[Ff]rom|[Dd]uring|[Ee]arly|[Ll]ate|[Mm]id) )May|May(?= \d))\b/g;
const VAGUE_TIME = /\b(?:(?:a )?(?:few|couple of)|several|within (?:a|an|the)|in the (?:next|coming)) (?:\w+ )?(?:hour|day|week|month|quarter|year)s?\b/gi;

/** Our own paperwork, which the client has never seen. "Release notes" and "clinical notes" are fine. */
const OUR_NOTES =
  /\b(?:(?:your|the|our|my|these|those) (?:(?:discovery|sales|meeting|phone|call) )*|(?:discovery|sales|meeting|call) )notes\b|\b(?:your|the|our) supporting material\b/gi;
const NOT_FOR_CLIENT = "The client reads this and hasn't seen any notes. Edit it to say “You mentioned…”, or state it directly.";

export type FactSources = {
  /** What the salesperson has stated or accepted. Any fact may come from here. */
  trusted: string;
  /** Amounts and durations found only here are flagged, with the reason given. */
  background: { text: string; reason: string }[];
  /** Where each quote must be found. */
  fields: Record<string, string>;
};

export function sourcesFromDetails(details: ProposalDetails): FactSources {
  return {
    trusted: SOURCE_FIELDS.filter((field) => field !== "supporting_material")
      .map((field) => (field === "date_of_call" ? formatDay(details[field]) : details[field]))
      .join("\n"),
    background: [
      {
        text: details.supporting_material,
        reason: "This comes from the supporting material. Make sure it's about this client.",
      },
    ],
    fields: details,
  };
}

/**
 * Finds anything specific in a section that the salesperson didn't provide, and any mention of our
 * own notes. It covers numbers, amounts, dates, percentages, links and quotes. It can't judge names or vague claims, which is
 * why a manager still reads every proposal.
 */
export function checkFacts(section: DraftedSection, { trusted, background, fields }: FactSources): FactCheck[] {
  let text = section.body.replace(/^\s*\d+[.)]\s+/gm, "");
  for (const { token } of PLACEHOLDERS) text = text.replaceAll(token, " ");

  const everything = [trusted, ...background.map((source) => source.text)].join("\n");
  const inTrusted = findNumbers(trusted);
  const inEverything = findNumbers(everything);
  const mentioned = simplify(everything);

  const checks = new Map<string, string>();
  const flag = (found: string, reason: string) => {
    if (!checks.has(found)) checks.set(found, reason);
  };

  for (const { text: found, value, kind } of findNumbers(text)) {
    // An amount or duration in pasted notes may belong to another client, so it needs a person to agree.
    const strict = kind === "money" || kind === "duration";
    const known = (strict ? inTrusted : inEverything).some(
      (source) => source.value === value && (kind === "plain" || source.kind === kind),
    );
    if (known) continue;
    const origin = strict && background.find((source) => findNumbers(source.text).some((n) => n.value === value));
    flag(found, origin ? origin.reason : "This isn't in your notes.");
  }
  for (const pattern of [LINK, NAMED_DAY, VAGUE_TIME]) {
    for (const [found] of text.matchAll(pattern)) {
      if (!mentioned.includes(simplify(found))) flag(found, "This isn't in your notes.");
    }
  }
  for (const [found] of text.matchAll(OUR_NOTES)) flag(found, NOT_FOR_CLIENT);
  for (const { text: found, reason } of findUnfinishedBlanks(text)) flag(found, reason);
  for (const { claim, field, quote } of section.sources) {
    if (!quote.trim() || !simplify(fields[field] ?? "").includes(simplify(quote))) {
      flag(claim, "Claude gave a source for this, but it isn't in your notes.");
    }
  }
  return [...checks].map(([found, reason]) => ({ text: found, reason }));
}
