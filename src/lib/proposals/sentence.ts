import { findNumbers } from "@/lib/claude/numbers";
import type { SectionKey } from "@/types/proposal";
import type { Placeholder } from "./placeholders";

const isMany = ({ label }: Placeholder) => label.endsWith("s");

/** Why a locked detail can't be typed over or removed. */
export function livesInBox(placeholder: Placeholder): string {
  const name = placeholder.label.toLowerCase();
  return isMany(placeholder)
    ? `The ${name} live in the ${placeholder.label} box, so they stay the same everywhere. Change them there.`
    : `The ${name} lives in the ${placeholder.label} box, so it stays the same everywhere. Change it there.`;
}

/** Puts back tokens that an edit removed, at the place where the text changed. */
export function restoreTokens(before: string, after: string, missing: string[]): { text: string; at: number } {
  let at = 0;
  while (at < after.length && before[at] === after[at]) at += 1;
  const [start, end] = [after.slice(0, at), after.slice(at)];
  const gap = (text: string, edge: RegExp) => (edge.test(text) ? " " : "");
  return { text: start + gap(start, /[\p{L}\d]$/u) + missing.join(" ") + gap(end, /^[\p{L}\d]/u) + end, at };
}

/** The two details Claude never sees. Each has a box in its own section, which only a person changes. */
export const VALUE_BOXES = {
  pricing: { field: "estimated_pricing", noun: "price", label: "Price", title: "Pricing", token: "[price]" },
  timeline: { field: "proposed_timeline", noun: "timeline", label: "Timeline", title: "Timeline", token: "[timeline]" },
} as const;

export type BoxSection = keyof typeof VALUE_BOXES;
export const isBoxSection = (key: SectionKey): key is BoxSection => key in VALUE_BOXES;

export type ValueOffer = (typeof VALUE_BOXES)[BoxSection] & { value: string };

/** "2026" is more likely a year than a price. */
const looksLikePrice = (text: string, value: number) => value >= 100 && !/^(?:19|20)\d\d$/.test(text);

/**
 * A price typed into the Pricing sentence, or a duration into the Timeline one, that wasn't there
 * before. The app offers to move it into its box, so there is only ever one price and one timeline.
 */
export function findOffer(key: SectionKey, text: string, original: string, declined: string[]): ValueOffer | null {
  if (!isBoxSection(key)) return null;
  const values = (source: string) =>
    findNumbers(source)
      .filter(({ kind, text: found, value }) =>
        key === "timeline" ? kind === "duration" : kind === "money" || (kind === "plain" && looksLikePrice(found, value)),
      )
      .map((found) => found.text);
  const known = [...values(original), ...declined];
  const value = values(text).find((found) => !known.includes(found));
  return value ? { ...VALUE_BOXES[key], value } : null;
}

/**
 * Removes a typed value that moved into its box. If the person retyped the whole sentence, the chip
 * was pushed to the start, so it goes where they typed the value.
 */
export function takeOut(text: string, value: string, token: string, original: string): string {
  const pattern = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s*");
  if (text.startsWith(token) && !original.startsWith(token)) {
    return text.slice(token.length).trimStart().replace(new RegExp(pattern), token);
  }
  return text
    .replace(new RegExp(`[ \\t]*${pattern}`), "")
    .replace(/[ \t]+([.,;:])/g, "$1")
    .replace(/^[ \t]+/, "");
}
