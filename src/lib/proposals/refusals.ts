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
    "Nothing was saved, because this proposal was changed after you opened it, perhaps in another tab. We've loaded the latest version. Check it, then try again.",
  ],
  locked: [409, "Nothing was changed, because this proposal has been submitted. Choose Edit proposal first to take it back."],
  already_submitted: [409, "This proposal has already been submitted, so it wasn't submitted again."],
  not_ready: [409, "This can't be submitted yet, because something is still missing or marked “Check this”."],
  change_first: [409, "Make the changes your manager asked for first, then submit it again."],
  already_sent: [409, "This proposal has already been sent to the client, so it can't be changed. Create a new proposal instead."],
  email_in_progress: [
    409,
    "Nothing was changed, because an email to the client may already have gone out. Finish that step first.",
  ],
  not_a_manager: [403, "Nothing was changed, because only an active manager can do this."],
  review_not_found: [404, "We couldn't find this submission. The link may be incomplete."],
  taken_back: [
    409,
    "Your decision wasn't saved, because the salesperson took this proposal back to edit it. You'll be emailed when it's submitted again.",
  ],
  already_decided: [409, "Your decision wasn't saved, because a manager has already decided on this proposal."],
  own_proposal: [403, "You can't decide on your own proposal. Another manager has to do it."],
  comment_needed: [400, "Add a comment so the salesperson knows what to change."],
  not_waiting: [409, "Nobody was emailed, because this proposal has moved on since you opened it."],
  already_sent_once: [409, "This was already sent to the client, so it wasn't sent again."],
  sending_now: [409, "This is already being sent, so it wasn't sent a second time. Wait a moment."],
  check_first: [
    409,
    "Nothing was sent, because an earlier email may already have gone out. Check the Sent folder first, then tell us below.",
  ],
  not_approved: [409, "Nothing was sent, because this proposal no longer has a manager's approval."],
  email_limit: [
    429,
    "Nothing was sent, because you've reached today's limit of 15 client emails. Download the PDF and send it yourself, or try again tomorrow.",
  ],
  already_resolved: [409, "This was already sorted out, so nothing was changed. We've loaded the latest version."],
  was_submitted: [409, "This can't be deleted, because it was submitted to a manager. We keep those so the history can be trusted."],
  daily_limit: [
    429,
    `You've used today's limit of ${DAILY_CLAUDE_LIMIT} Claude requests. Your work is saved. You can still edit by hand, and Claude is available again tomorrow.`,
  ],
};

/** Turns a refusal from a database function into a message for the screen. */
export function throwIfRefused<T extends object>(result: T | { error: string }): asserts result is T {
  if ("error" in result && typeof result.error === "string") throw refuse(result.error);
}

/** The same wording, for a check made before asking the database. */
export function refuse(code: string): RouteError {
  const [status, message] = REFUSALS[code] ?? [500, "The database refused this change, so nothing was saved."];
  return new RouteError(status, code, message, false, `Refused: ${code}`);
}
