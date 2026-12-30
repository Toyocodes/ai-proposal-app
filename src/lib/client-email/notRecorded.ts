import type { EmailState } from "@/types/review";

/** How an email to the client went, when saving that result failed. */
export type NotRecorded = Exclude<EmailState, "sending">;

const PREFIX = "client_email_not_recorded_";

/** One code for the error, the saved problem and the screen, so all three say the same thing. */
export const notRecordedCode = (result: NotRecorded) => PREFIX + result;

export function readNotRecorded(code: string | null | undefined): NotRecorded | null {
  return code?.startsWith(PREFIX) ? (code.slice(PREFIX.length) as NotRecorded) : null;
}

const LATER = "In about 3 minutes, this page will ask you to check the Sent folder.";

export const NOT_RECORDED: Record<NotRecorded, { title: string; message: string; next: string; reason: string; card: string }> = {
  sent: {
    title: "Sent, but not recorded",
    message: "The email went out, but we couldn't record it. Don't send it again.",
    next: LATER,
    reason: "Gmail accepted the email, but we couldn't save that it was sent.",
    card: "sent, but we couldn't record it",
  },
  failed: {
    title: "Not sent, and not recorded",
    message: "The email wasn't sent, and we couldn't record that.",
    next: `${LATER} Then you can try again.`,
    reason: "The email wasn't sent, but we couldn't save that.",
    card: "not sent, and we couldn't record it",
  },
  unknown: {
    title: "Not confirmed",
    message: "The connection dropped before Gmail answered, and we couldn't record that. Don't send it again yet.",
    next: LATER,
    reason: "The connection dropped before Gmail answered.",
    card: "we can't confirm it was sent",
  },
};
