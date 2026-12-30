import "server-only";
import { RouteError } from "@/lib/api/RouteError";
import { loadApprovedCopy, type ApprovedCopy } from "@/lib/approvals/loadApprovedCopy";
import type { CurrentUser } from "@/types/user";
import { alertOwner } from "@/lib/email/alertOwner";
import { toHtml, toText } from "@/lib/email/content";
import { trySendEmail, type EmailResult } from "@/lib/email/sendEmail";
import { technicalDetail } from "@/lib/errors/explainFailure";
import { isSimulated, simulateFailure } from "@/lib/errors/simulateFailure";
import { pdfFileName } from "@/lib/pdf/pdfFileName";
import { refuse, throwIfRefused } from "@/lib/proposals/refusals";
import { buildPdf } from "@/lib/share/downloadPdf";
import { callDatabase } from "@/lib/supabase/callDatabase";
import { clientEmail } from "./clientEmail";
import { NOT_RECORDED, notRecordedCode } from "./notRecorded";

/** Per salesperson. The demo login is public, so this limits what a stranger could send. */
const DAILY_LIMIT = 15;

const PDF_PROBLEM =
  "We couldn't create the PDF because of a fault in the app, so nothing was sent. The proposal is still approved. Try again.";

/**
 * Emails the client once. The order matters: build the PDF, reserve the one email the database
 * allows, send it, then record how it went. If anything fails before sending, nothing goes out.
 */
export async function sendToClient(user: CurrentUser, proposalId: string): Promise<void> {
  const copy = await loadApprovedCopy(proposalId);
  if (!copy) throw refuse("not_approved");
  const pdf = await buildPdf({ proposalId, proposal: copy, actorId: user.id, problem: PDF_PROBLEM });

  const reserved = await callDatabase<{ email_id: string } | { error: string }>("start_client_email", {
    p_actor: user.id,
    p_proposal: proposalId,
    p_review: copy.reviewId,
    p_daily_limit: DAILY_LIMIT,
  });
  throwIfRefused(reserved);

  const result = await deliver(user, copy, pdf);
  await record(reserved.email_id, result, copy, { p_actor: user.id, p_proposal: proposalId });
}

async function deliver(user: CurrentUser, copy: ApprovedCopy, pdf: Buffer): Promise<EmailResult> {
  const { client_email, company_name } = copy.snapshot.details;
  if (isSimulated("client_email") || isSimulated("client_email_unknown")) {
    const state = isSimulated("client_email") ? "failed" : "unknown";
    return { state, explanation: "this is a test failure", detail: "Test failure from SIMULATE_FAILURE" };
  }
  const content = clientEmail(copy);
  return trySendEmail({
    to: client_email,
    subject: content.subject,
    text: toText(content),
    html: toHtml(content),
    // Gmail sends it, but the client's reply goes to the salesperson.
    replyTo: { name: copy.snapshot.salesperson_name, address: user.email },
    attachments: [{ filename: pdfFileName(company_name), content: pdf, contentType: "application/pdf" }],
  });
}

function describe(result: EmailResult, { snapshot: { details } }: ApprovedCopy): string {
  if (result.state === "sent") return `Sent to ${details.client_name} at ${details.client_email}`;
  if (result.state === "failed") return `The email wasn't sent because ${result.explanation}.`;
  return `We can't confirm whether the email was sent, because ${result.explanation}.`;
}

async function record(emailId: string, result: EmailResult, copy: ApprovedCopy, about: { p_actor: string; p_proposal: string }) {
  try {
    simulateFailure("client_email_record");
    await callDatabase("finish_client_email", {
      p_email: emailId,
      p_state: result.state,
      p_message_id: result.state === "sent" ? result.messageId : null,
      p_message: describe(result, copy),
      p_detail: result.state === "sent" ? null : result.detail,
    });
  } catch (error) {
    // The reservation is still there, so nobody can send it a second time by accident.
    const [code, { message }, detail] = [notRecordedCode(result.state), NOT_RECORDED[result.state], technicalDetail(error)];
    // A second, simpler save, so the page can give the real reason even after a reload.
    await callDatabase("report_problem", { ...about, p_code: code, p_message: message, p_detail: detail }).catch((cause) =>
      console.error(`[send] the reason for ${emailId} couldn't be saved either`, cause),
    );
    await alertOwner(`The client email for ${copy.snapshot.details.company_name} couldn't be recorded. Result: ${result.state}`, error);
    throw new RouteError(500, code, message, false, detail);
  }
}
