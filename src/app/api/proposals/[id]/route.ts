import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { loadSaved } from "@/lib/proposals/loadProposals";
import { requireOwnProposal } from "@/lib/proposals/requireOwnProposal";
import { detailsChangeSchema, updateDetails } from "@/lib/proposals/updateDetails";

type Context = RouteContext<"/api/proposals/[id]">;

export const GET = apiRoute({ doing: "load this proposal" }, async (_request, { params }: Context) => {
  const { proposal } = await requireOwnProposal((await params).id);
  return Response.json(proposal);
});

/** Fills in missing details, or corrects the client's. */
export const PATCH = apiRoute({ doing: "save this detail" }, async (request, { params }: Context) => {
  const { user, proposal } = await requireOwnProposal((await params).id);
  const { version, changes } = await readBody(request, detailsChangeSchema);
  await updateDetails(user.id, proposal, version, changes);
  return Response.json(await loadSaved(proposal.id));
});
