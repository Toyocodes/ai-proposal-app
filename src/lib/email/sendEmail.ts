import "server-only";
import { requireEnv } from "@/lib/env/requireEnv";
import { createGmailTransport } from "./transport";

export type OutgoingEmail = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  attachments?: { filename: string; content: Buffer; contentType: string }[];
};

/** Sends one email and returns Gmail's message id. Throws if Gmail doesn't accept it. */
export async function sendEmail(email: OutgoingEmail): Promise<string> {
  const transport = createGmailTransport();
  try {
    const result = await transport.sendMail({
      ...email,
      from: { name: "Koya Talent", address: requireEnv("GMAIL_USER") },
    });
    return result.messageId;
  } finally {
    transport.close();
  }
}
