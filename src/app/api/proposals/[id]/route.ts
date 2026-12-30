import { z } from "zod";
import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { loadSaved } from "@/lib/proposals/loadProposals";
import { throwIfRefused } from "@/lib/proposals/refusals";
import { requireOwnProposal } from "@/lib/proposals/requireOwnProposal";
import { detailsChangeSchema, updateDetails } from "@/lib/proposals/updateDetails";
import { callDatabase } from "@/lib/supabase/callDatabase";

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

/** Only for a draft that was never submitted. The activity log keeps the record. */
export const DELETE = apiRoute(
  { doing: "delete this draft", reassurance: "It's still here." },
  async (request, { params }: Context) => {
    const { user, proposal } = await requireOwnProposal((await params).id);
    const { version } = await readBody(request, z.object({ version: z.int("Reload the page and try again.") }));
    throwIfRefused(
      await callDatabase<object>("delete_proposal", { p_actor: user.id, p_proposal: proposal.id, p_version: version }),
    );
    return Response.json({ deleted: true });
  },
);
