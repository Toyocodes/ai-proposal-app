const WORDS: Record<string, number> = {
  two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
  thousand: 1000, million: 1_000_000, dozen: 12,
};
const SCALE: Record<string, number> = { k: 1000, m: 1_000_000, thousand: 1000, million: 1_000_000 };

const MONEY_BEFORE = /(?:[$£€₦¥]|\b(?:USD|GBP|EUR|NGN|N))\s*$/;
const MONEY_AFTER = /^\s*(?:USD|GBP|EUR|NGN|dollars?|pounds?|euros?|naira)\b/i;
const PERCENT_AFTER = /^\s*(?:%|per ?cent\b)/i;
const DURATION_AFTER = /^[\s-]*(?:(?:working|business|calendar)[\s-]+)?(?:minute|hour|day|week|fortnight|month|quarter|year)s?\b/i;

export type NumberKind = "money" | "percent" | "duration" | "plain";
export type FoundNumber = { text: string; value: number; kind: NumberKind };

/**
 * Every number in a text, written as digits ("12,000", "12k") or words ("twelve").
 * "one" is left out because it is mostly not a number ("one place"), unless a unit follows.
 */
export function findNumbers(source: string): FoundNumber[] {
  // "N5,000" and "USD5,000" need a space, or the number looks like part of a word.
  const text = source.replace(/\b(USD|GBP|EUR|NGN|N)(?=\d)/g, "$1 ");
  const pattern = new RegExp(
    `(?<![\\w.])(\\d[\\d,]*(?:\\.\\d+)?)(?:\\s?(k|m|thousand|million)\\b)?|\\b(one|${Object.keys(WORDS).join("|")})\\b`,
    "gi",
  );
  const found: FoundNumber[] = [];
  for (const match of text.matchAll(pattern)) {
    const [whole, digits, scale, word] = match;
    const before = text.slice(0, match.index);
    const after = text.slice(match.index + whole.length);

    const symbol = before.match(MONEY_BEFORE)?.[0] ?? "";
    const unit = (after.match(MONEY_AFTER) ?? after.match(PERCENT_AFTER) ?? after.match(DURATION_AFTER))?.[0] ?? "";
    const kind: NumberKind =
      symbol || MONEY_AFTER.test(after) ? "money"
      : PERCENT_AFTER.test(after) ? "percent"
      : DURATION_AFTER.test(after) ? "duration"
      : "plain";
    if (word?.toLowerCase() === "one" && kind === "plain") continue;

    const value = digits
      ? Number(digits.replaceAll(",", "")) * (SCALE[scale?.toLowerCase() ?? ""] ?? 1)
      : (WORDS[word.toLowerCase()] ?? 1);
    found.push({ text: (symbol + whole + unit).trim(), value, kind });
  }
  return found;
}
