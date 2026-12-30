import { apiRoute } from "@/lib/api/apiRoute";
import { loadApprovedCopy } from "@/lib/approvals/loadApprovedCopy";
import { clientEmail } from "@/lib/client-email/clientEmail";
import { pdfFileName } from "@/lib/pdf/pdfFileName";
import { refuse } from "@/lib/proposals/refusals";
import { requireOwnProposal } from "@/lib/proposals/requireOwnProposal";
import type { EmailPreview } from "@/types/proposal";

/** The exact email the client will get, built by the same code that sends it. */
export const GET = apiRoute(
  { doing: "show the email" },
  async (_request, { params }: RouteContext<"/api/proposals/[id]/email-preview">) => {
    const { proposal } = await requireOwnProposal((await params).id);
    const copy = await loadApprovedCopy(proposal.id);
    if (!copy) throw refuse("not_approved");
    const { client_email, company_name } = copy.snapshot.details;
    const preview: EmailPreview = { to: client_email, attachment: pdfFileName(company_name), ...clientEmail(copy) };
    return Response.json(preview);
  },
);
