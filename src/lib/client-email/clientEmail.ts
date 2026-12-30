import "server-only";
import type { ApprovedCopy } from "@/lib/approvals/loadApprovedCopy";
import { appLink } from "@/lib/email/appLink";
import type { EmailContent } from "@/lib/email/content";
import { greetingName } from "@/lib/format/names";

/** The email from docs/assets/client-email-template.md, filled in from the approved copy only. */
export function clientEmail({ snapshot, token }: ApprovedCopy): EmailContent {
  const { client_name, company_name } = snapshot.details;
  return {
    subject: `Proposal for ${company_name}`,
    lines: [
      `Hi ${greetingName(client_name)},`,
      "Thanks again for taking the time to speak with us. Based on our conversation, we have put together a customised proposal for your review.",
      { before: "You can view the proposal here:", link: "View your proposal", url: appLink(`/p/${token}`) },
      "This document outlines the project scope, timeline, pricing details, and recommended approach.",
      "If you have any questions or would like to make adjustments, feel free to reach out. We are happy to iterate with you.",
      "Looking forward to hearing your thoughts.",
      `Best regards,\n${snapshot.salesperson_name}\nKoya Talent`,
    ],
  };
}
