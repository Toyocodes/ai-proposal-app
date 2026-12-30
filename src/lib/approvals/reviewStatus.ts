import type { EmailState, Notice, ReviewStatus } from "@/types/review";

export type ReviewRow = {
  id: string;
  submitted_at: string;
  submitted_by_name: string;
  decision: ReviewStatus["decision"];
  decided_at: string | null;
  decided_by_name: string | null;
  comment: string | null;
  share_token: string | null;
};

export type EmailRow = {
  review_id: string;
  kind: string;
  recipient_id: string | null;
  to_name: string;
  state: EmailState;
  error_detail: string | null;
  created_at: string;
  updated_at: string;
};

/** Matches the time after which the database lets an unfinished email be sent again. */
const STUCK_AFTER_MS = 2 * 60 * 1000;

/** An email left "sending" after the server stopped may or may not have gone, so we say so. */
export function settledState({ state, updated_at }: Pick<EmailRow, "state" | "updated_at">, stuckAfter = STUCK_AFTER_MS): EmailState {
  return state === "sending" && Date.now() - Date.parse(updated_at) > stuckAfter ? "unknown" : state;
}

/** The latest email to each person, in the order they were first emailed. */
function noticesOf(kind: string, emails: EmailRow[]): Notice[] {
  const latest = new Map<string, Notice>();
  for (const email of emails) {
    if (email.kind !== kind || !email.recipient_id) continue;
    latest.set(email.recipient_id, { name: email.to_name, state: settledState(email), detail: email.error_detail });
  }
  return [...latest.values()];
}

/** `emails` must be oldest first. */
export function toReviewStatus(row: ReviewRow, emails: EmailRow[]): ReviewStatus {
  const own = emails.filter(({ review_id }) => review_id === row.id);
  return {
    id: row.id,
    submittedAt: row.submitted_at,
    submittedByName: row.submitted_by_name,
    decision: row.decision,
    decidedAt: row.decided_at,
    decidedByName: row.decided_by_name,
    comment: row.comment,
    shareToken: row.share_token,
    managerNotices: noticesOf("manager_notice", own),
    decisionNotices: noticesOf("decision_notice", own),
  };
}
