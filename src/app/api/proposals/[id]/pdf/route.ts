import { apiRoute } from "@/lib/api/apiRoute";
import { RouteError } from "@/lib/api/RouteError";
import { requireRole } from "@/lib/auth/requireRole";
import { loadApprovedCopy } from "@/lib/approvals/loadApprovedCopy";
import { downloadPdf } from "@/lib/share/downloadPdf";

export const maxDuration = 60;

/** For the owner and for managers, from approval onwards. */
export const GET = apiRoute(
  { doing: "create the PDF", reassurance: "Try again in a moment." },
  async (_request, { params }: RouteContext<"/api/proposals/[id]/pdf">) => {
    const user = await requireRole("salesperson", "manager");
    const { id } = await params;
    const proposal = await loadApprovedCopy(id);
    if (!proposal) {
      throw new RouteError(404, "not_approved", "There's no PDF, because this proposal isn't approved. The PDF is available once a manager approves it.");
    }
    const problem = "We couldn't create the PDF because of a fault in the app. The proposal itself is safe. Try again.";
    return downloadPdf({ proposalId: id, proposal, actorId: user.id, problem });
  },
);
