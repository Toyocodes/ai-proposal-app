import { z } from "zod";
import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { loadSaved } from "@/lib/proposals/loadProposals";
import { requireOwnProposal } from "@/lib/proposals/requireOwnProposal";
import { submitProposal } from "@/lib/proposals/submitProposal";

/** Room to email several managers. */
export const maxDuration = 60;

const submitSchema = z.object({ version: z.int("Reload the page and try again.") });

export const POST = apiRoute(
  { doing: "submit this proposal", reassurance: "Nothing was changed." },
  async (request, { params }: RouteContext<"/api/proposals/[id]/submit">) => {
    const { user, proposal } = await requireOwnProposal((await params).id);
    const { version } = await readBody(request, submitSchema);
    await submitProposal(user.id, proposal, version);
    return Response.json(await loadSaved(proposal.id));
  },
);
