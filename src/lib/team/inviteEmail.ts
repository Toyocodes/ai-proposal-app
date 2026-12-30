import "server-only";
import { appLink } from "@/lib/email/appLink";
import type { EmailContent } from "@/lib/email/content";
import { firstName } from "@/lib/format/names";

/** Asks a new person to choose their own password. */
export function inviteEmail(name: string, addedBy: string, token: string): EmailContent {
  return {
    subject: "Set your password for Koya Proposals",
    lines: [
      `Hi ${firstName(name)},`,
      `${addedBy} has added you to Koya Proposals, where Koya Talent writes and approves client proposals.`,
      { before: "Choose your password to get started:", link: "Set my password", url: appLink(`/set-password?token=${token}`) },
      "This link works once and expires after about an hour. If it has expired, ask for a new one.",
      "If you weren't expecting this, you can ignore it.",
      "Koya Proposals",
    ],
  };
}
