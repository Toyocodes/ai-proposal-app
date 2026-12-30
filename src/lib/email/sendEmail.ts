import "server-only";
import { requireEnv } from "@/lib/env/requireEnv";
import { emailErrorDetail, explainEmailError } from "./explainEmailError";
import { createGmailTransport } from "./transport";

export type OutgoingEmail = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: { name: string; address: string };
  attachments?: { filename: string; content: Buffer; contentType: string }[];
};

export type EmailResult =
  | { state: "sent"; messageId: string }
  | {
      /** "failed" means it certainly didn't go. "unknown" means the connection dropped too late to tell. */
      state: "failed" | "unknown";
      /** Finishes "... because". */
      explanation: string;
      detail: string;
    };

/** Sends one email, once, and says honestly how it went. Never throws. */
export async function trySendEmail(email: OutgoingEmail): Promise<EmailResult> {
  let handedOver = false;
  try {
    const transport = createGmailTransport({ onHandover: () => (handedOver = true) });
    try {
      const from = { name: "Koya Talent", address: requireEnv("GMAIL_USER") };
      const { messageId } = await transport.sendMail({ ...email, from });
      return { state: "sent", messageId };
    } finally {
      transport.close();
    }
  } catch (error) {
    const detail = emailErrorDetail(error);
    console.error(`[email] "${email.subject}" wasn't confirmed: ${detail}`);
    // Once Gmail has the message, only a clear "no" from Gmail proves it wasn't sent.
    if (handedOver && !(error as { responseCode?: number }).responseCode) {
      return { state: "unknown", explanation: "the connection to Gmail dropped before it answered", detail };
    }
    return { state: "failed", explanation: explainEmailError(error, email.to), detail };
  }
}

/** For the setup check: throws the plain error if Gmail doesn't accept it. */
export async function sendEmail(email: OutgoingEmail): Promise<string> {
  const result = await trySendEmail(email);
  if (result.state !== "sent") throw new Error(result.detail);
  return result.messageId;
}
