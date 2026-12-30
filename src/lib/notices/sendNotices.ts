import "server-only";
import { alertOwner } from "@/lib/email/alertOwner";
import { toHtml, toText } from "@/lib/email/content";
import { trySendEmail } from "@/lib/email/sendEmail";
import { throwIfRefused } from "@/lib/proposals/refusals";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { Review } from "@/types/review";
import { decisionNotice, managerNotice } from "./noticeEmails";

type Reserved = { id: string; email: string; name: string };
type Kind = "manager_notice" | "decision_notice";

const WRITE = { manager_notice: managerNotice, decision_notice: decisionNotice };

/**
 * Emails everyone who should hear about a submission or a decision and hasn't yet. The database
 * reserves each email first, so nobody is emailed twice. A failed email is recorded, not thrown:
 * the submission or decision still stands, and the screen shows who wasn't told.
 */
export async function sendNotices(actorId: string, kind: Kind, review: Review): Promise<void> {
  const reserved = await callDatabase<{ emails: Reserved[] } | { error: string }>("start_notices", {
    p_actor: actorId,
    p_review: review.id,
    p_kind: kind,
  });
  throwIfRefused(reserved);
  await Promise.all(reserved.emails.map((person) => sendOne(kind, review, person)));
}

async function sendOne(kind: Kind, review: Review, { id, email, name }: Reserved) {
  const content = WRITE[kind](name, review);
  const result = await trySendEmail({ to: email, subject: content.subject, text: toText(content), html: toHtml(content) });
  const message = {
    sent: `${name} was emailed`,
    failed: `${name} wasn't emailed because ${"explanation" in result ? result.explanation : ""}.`,
    unknown: `We can't confirm that ${name} was emailed, because the connection to Gmail dropped before it answered.`,
  }[result.state];

  try {
    await callDatabase("finish_notice", {
      p_email: id,
      p_state: result.state,
      p_message_id: result.state === "sent" ? result.messageId : null,
      p_message: message,
      p_detail: result.state === "sent" ? null : result.detail,
    });
  } catch (error) {
    await alertOwner(`An email to ${name} about ${review.snapshot.details.company_name} couldn't be recorded`, error);
    throw error;
  }
}
