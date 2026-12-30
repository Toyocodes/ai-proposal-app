import "server-only";
import { alertOwner } from "@/lib/email/alertOwner";
import { toHtml, toText } from "@/lib/email/content";
import { trySendEmail, type EmailResult } from "@/lib/email/sendEmail";
import { explainFailure, technicalDetail } from "@/lib/errors/explainFailure";
import { firstName } from "@/lib/format/names";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { TeamNotice } from "@/types/team";
import { createPasswordLink } from "./account";
import { inviteEmail } from "./inviteEmail";

/** An invitation the database has reserved, so it can't be sent twice at once. */
export type ReservedInvite = { email_id: string; email: string; name: string };

async function deliver({ email, name }: ReservedInvite, addedBy: string): Promise<EmailResult> {
  try {
    const { token } = await createPasswordLink(email);
    const content = inviteEmail(name, addedBy, token);
    return await trySendEmail({ to: email, subject: content.subject, text: toText(content), html: toHtml(content) });
  } catch (error) {
    return { state: "failed", explanation: `the link couldn't be created: ${explainFailure(error)}`, detail: technicalDetail(error) };
  }
}

/** Creates the link, emails it, and records how it went. Never throws: the person is already saved. */
export async function sendInvite(invite: ReservedInvite, addedBy: string, personId: string): Promise<TeamNotice> {
  const result = await deliver(invite, addedBy);
  const detail = result.state === "sent" ? undefined : result.detail;
  const text = {
    sent: `${invite.name} was emailed a link to set their password. It expires after about an hour.`,
    failed: `The email to ${invite.name} wasn't sent because ${"explanation" in result ? result.explanation : ""}. Choose Send a new link to try again.`,
    unknown: `We can't confirm that ${invite.name} was emailed, because the connection to Gmail dropped before it answered. Ask ${firstName(invite.name)}, or send a new link.`,
  }[result.state];

  try {
    await callDatabase("finish_invite", {
      p_email: invite.email_id,
      p_state: result.state,
      p_message_id: result.state === "sent" ? result.messageId : null,
      p_message: result.state === "sent" ? `Invitation sent: ${invite.name}` : text,
      p_detail: detail ?? null,
    });
  } catch (error) {
    await alertOwner(`An invitation to ${invite.name} couldn't be recorded. Result: ${result.state}`, error);
    const unsaved = `${text} We couldn't record this in the activity because ${explainFailure(error)}.`;
    return { tone: "bad", text: unsaved, detail: [detail, technicalDetail(error)].filter(Boolean).join("\n"), personId };
  }
  return { tone: result.state === "sent" ? "ok" : "bad", text, detail, personId };
}
