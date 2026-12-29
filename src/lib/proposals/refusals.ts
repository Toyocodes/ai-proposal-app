import "server-only";
import { RouteError } from "@/lib/api/RouteError";

export const DAILY_CLAUDE_LIMIT = 40;

const REFUSALS: Record<string, [status: number, message: string]> = {
  not_allowed: [403, "Nothing was changed, because only an active salesperson can do this."],
  not_found: [404, "We couldn't find this proposal. It may have been moved to someone else."],
  already_drafted: [409, "This proposal already has a draft. Reload the page to see it."],
  busy: [409, "Nothing was changed, because Claude is still writing in this proposal. Give it a minute, then try again."],
  changed: [
    409,
    "Nothing was saved, because this proposal was changed in another tab or window. We've loaded the latest version. Check it, then try again.",
  ],
  locked: [409, "Nothing was changed, because this proposal has already been submitted."],
  daily_limit: [
    429,
    `You've used today's limit of ${DAILY_CLAUDE_LIMIT} Claude requests. Your work is saved. You can still edit by hand, and Claude is available again tomorrow.`,
  ],
};

/** Turns a refusal from a database function into a message for the screen. */
export function throwIfRefused<T extends object>(result: T | { error: string }): asserts result is T {
  if (!("error" in result) || typeof result.error !== "string") return;
  const [status, message] = REFUSALS[result.error] ?? [500, "The database refused this change, so nothing was saved."];
  throw new RouteError(status, result.error, message, false, `Refused by the database: ${result.error}`);
}
