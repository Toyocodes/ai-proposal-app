import { errorResponse } from "@/lib/api/errorResponse";
import { sendEmail } from "@/lib/email/sendEmail";
import { requireEnv } from "@/lib/env/requireEnv";
import { requireSetupKey } from "@/lib/setup-check/requireSetupKey";

export const maxDuration = 60;

export async function POST(request: Request) {
  const refused = requireSetupKey(request);
  if (refused) return refused;

  try {
    // Only ever sent to the app's own Gmail address, never to one from the browser.
    const to = requireEnv("GMAIL_USER");
    await sendEmail({
      to,
      subject: "Koya Proposals: test email",
      text: "This test email was sent by the setup check. Gmail is working.",
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[setup-check] test email failed", error);
    const detail = error instanceof Error ? error.message : String(error);
    return errorResponse(502, "email_failed", `The test email wasn't sent. Reason: ${detail}`, true);
  }
}
