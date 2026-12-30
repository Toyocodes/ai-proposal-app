import "server-only";
import { technicalDetail } from "@/lib/errors/explainFailure";
import { trySendEmail } from "./sendEmail";

/**
 * Emails whoever runs the app. Only for when the database itself is failing, because then the
 * problem can't be saved to the activity log or shown on a status card.
 */
export async function alertOwner(what: string, error: unknown): Promise<void> {
  const detail = technicalDetail(error);
  console.error(`[alert] ${what}: ${detail}`);
  const to = process.env.GMAIL_USER?.trim();
  if (!to) return;
  await trySendEmail({
    to,
    subject: "Koya Proposals needs attention",
    text: `${what}.\n\nExact error: ${detail}\n\nTime: ${new Date().toISOString()}\n\nCheck that the database is working.`,
  });
}
