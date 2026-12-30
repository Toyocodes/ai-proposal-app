import { findNumbers, type NumberKind } from "@/lib/claude/numbers";
import { VALUE_BOXES, type BoxSection } from "./sentence";

const TOPICS: Record<BoxSection, string> = {
  pricing: "price|prices|pricing|cost|fee|fees|quote|discount",
  timeline: "timeline|time ?frame|timescale|deadline|duration|schedule",
};
const VALUES: Record<BoxSection, NumberKind> = { pricing: "money", timeline: "duration" };

const LEAD_IN = "(?:(?:please|also|then|just|now|kindly|can you|could you|i want(?: you)? to|i'd like(?: you)? to|we need to|let's)\\s+)*";
const CHANGE =
  "(?:change|set|make|update|increase|raise|reduce|lower|cut|drop|double|halve|adjust|extend|shorten|move|bring|correct|fix|replace|add|give|offer|apply)";
/** "Remove the sentence about the price" is about the wording, so Claude can do it. */
const ABOUT_WORDING = /\b(?:mention\w*|refer\w*|sentence|paragraph|line|wording|word|words)\b/i;

const hasValue = (text: string, kinds: NumberKind[]) => findNumbers(text).some(({ kind }) => kinds.includes(kind));

/** Whether one part of an instruction asks for a new price (or timeline). */
function asksFor(box: BoxSection, part: string): boolean {
  const matches = (pattern: string) => new RegExp(pattern, "i").test(part);
  const topic = `(?:${TOPICS[box]})\\b`;
  const isValue = hasValue(part, [VALUES[box]]);
  if (ABOUT_WORDING.test(part) && !isValue) return false;
  return (
    // "change the price", "reduce our total cost"
    matches(`^${LEAD_IN}${CHANGE}\\s+(?:\\S+\\s+){0,3}?${topic}`) ||
    // "the price should be 500", "timeline: 6 weeks", "say the price is 500 USD"
    (hasValue(part, [VALUES[box], "percent", "plain"]) &&
      matches(`(?:^|\\b(?:the|our|new|total)\\s+)${topic}\\s*(?:[:=]|to|is|of|at|as|should|must|needs|will|now|\\S*\\d)`)) ||
    // "make it 500 USD", "say it takes 6 weeks"
    (isValue && matches(`^${LEAD_IN}(?:(?:change|set|make|say)\\s+(?:that\\s+)?it|charge)\\b`))
  );
}

/** "and the timeline", "to 6 weeks": the end of a request that was split in two. */
function carriesOn(part: string): BoxSection | "same" | null {
  for (const box of Object.keys(TOPICS) as BoxSection[]) {
    if (new RegExp(`^(?:the\\s+|our\\s+)?(?:${TOPICS[box]})(?:\\s+(?:to|is)\\b.*)?$`, "i").test(part)) return box;
  }
  const words = part.replace(/^(?:(?:not|or|from|to|instead of)\s+)+/i, "");
  const [value] = findNumbers(words);
  return value && value.text.length >= words.length ? "same" : null;
}

export type SplitRequest = {
  /** The boxes this instruction asks to change. */
  boxes: BoxSection[];
  /** What is left for Claude, in the person's own words. */
  rest: string;
};

/**
 * The price and timeline each live in one box, which Claude can't change. This separates requests
 * to change them from the rest of an instruction. Anything it doesn't recognise still can't change
 * them, because Claude never sees the values.
 */
export function splitRequest(instruction: string): SplitRequest {
  const pieces = instruction.trim().split(/([.;!?]+(?:\s+|$)|\n+|,\s+(?:(?:and|but|then)\s+)?|\s+(?:and|but|then)\s+)/i);
  const boxes = new Set<BoxSection>();
  let rest = "";
  let afterRequest = false;
  let join = "";
  for (let i = 0; i < pieces.length; i += 2) {
    const part = pieces[i].trim();
    if (!part) continue;
    const asked = (Object.keys(TOPICS) as BoxSection[]).filter((box) => asksFor(box, part));
    const more: BoxSection | "same" | null = afterRequest && asked.length === 0 ? carriesOn(part) : null;
    if (more && more !== "same") asked.push(more);
    asked.forEach((box) => boxes.add(box));
    afterRequest = asked.length > 0 || more !== null;
    if (!afterRequest) rest += (rest && (join || ", ")) + part;
    // The words between two kept parts stay as they were typed.
    join = afterRequest ? "" : (pieces[i + 1] ?? "");
  }
  return { boxes: [...boxes], rest };
}

/** e.g. "The price is set in the Price box under Pricing. Change it there." */
export const setInBox = (box: BoxSection) => {
  const { noun, label, title } = VALUE_BOXES[box];
  return `The ${noun} is set in the ${label} box under ${title}. Change it there.`;
};
