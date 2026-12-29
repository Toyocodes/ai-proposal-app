import { apiRoute } from "@/lib/api/apiRoute";
import { RouteError } from "@/lib/api/RouteError";
import { requireRole } from "@/lib/auth/requireRole";
import { loadProposal } from "@/lib/proposals/loadProposals";

export const GET = apiRoute(async (_request, { params }: RouteContext<"/api/proposals/[id]">) => {
  await requireRole("salesperson");
  const proposal = await loadProposal((await params).id);
  if (!proposal) throw new RouteError(404, "not_found", "We couldn't find this proposal.");
  return Response.json(proposal);
});
