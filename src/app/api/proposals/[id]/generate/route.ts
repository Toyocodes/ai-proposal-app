import { apiRoute } from "@/lib/api/apiRoute";
import { RouteError } from "@/lib/api/RouteError";
import { requireRole } from "@/lib/auth/requireRole";
import { draftProposal } from "@/lib/proposals/draftProposal";
import { loadProposal } from "@/lib/proposals/loadProposals";

/** Room for one retry of a slow Claude call, and shorter than the five-minute lock. */
export const maxDuration = 240;

export const POST = apiRoute(async (_request, { params }: RouteContext<"/api/proposals/[id]/generate">) => {
  const user = await requireRole("salesperson");
  const proposal = await loadProposal((await params).id);
  if (!proposal) throw new RouteError(404, "not_found", "We couldn't find this proposal.");
  await draftProposal(user.id, proposal);
  return Response.json({ ok: true });
});
