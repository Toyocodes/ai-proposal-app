import { apiRoute } from "@/lib/api/apiRoute";
import { draftProposal } from "@/lib/proposals/draftProposal";
import { loadSaved } from "@/lib/proposals/loadProposals";
import { requireOwnProposal } from "@/lib/proposals/requireOwnProposal";

/** Room for one retry of a slow Claude call, and shorter than the five-minute lock. */
export const maxDuration = 240;

export const POST = apiRoute(
  { doing: "write the draft", reassurance: "Your details are saved." },
  async (_request, { params }: RouteContext<"/api/proposals/[id]/generate">) => {
    const { user, proposal } = await requireOwnProposal((await params).id);
    await draftProposal(user.id, proposal);
    return Response.json(await loadSaved(proposal.id));
  },
);
