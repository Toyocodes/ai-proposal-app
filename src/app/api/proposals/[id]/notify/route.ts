import { apiRoute } from "@/lib/api/apiRoute";
import { RouteError } from "@/lib/api/RouteError";
import { loadSaved } from "@/lib/proposals/loadProposals";
import { requireOwnProposal } from "@/lib/proposals/requireOwnProposal";
import { notifyManagers } from "@/lib/proposals/submitProposal";

export const maxDuration = 60;

/** "Email again": emails only the managers who weren't told the first time. */
export const POST = apiRoute(
  { doing: "email the manager", reassurance: "The proposal is still submitted." },
  async (_request, { params }: RouteContext<"/api/proposals/[id]/notify">) => {
    const { user, proposal } = await requireOwnProposal((await params).id);
    if (proposal.status !== "pending_approval" || !proposal.review) {
      throw new RouteError(409, "not_waiting", "Nobody was emailed, because this proposal isn't waiting for a manager any more.");
    }
    await notifyManagers(user.id, proposal.review.id);
    return Response.json(await loadSaved(proposal.id));
  },
);
