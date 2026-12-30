import { z } from "zod";
import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { loadSaved } from "@/lib/proposals/loadProposals";
import { throwIfRefused } from "@/lib/proposals/refusals";
import { requireOwnProposal } from "@/lib/proposals/requireOwnProposal";
import { callDatabase } from "@/lib/supabase/callDatabase";

const reopenSchema = z.object({ version: z.int("Reload the page and try again.") });

/** Takes a submitted or approved proposal back to edit it, which cancels the approval. */
export const POST = apiRoute(
  { doing: "open this for editing", reassurance: "Nothing was changed." },
  async (request, { params }: RouteContext<"/api/proposals/[id]/reopen">) => {
    const { user, proposal } = await requireOwnProposal((await params).id);
    const { version } = await readBody(request, reopenSchema);
    throwIfRefused(
      await callDatabase<object>("reopen_proposal", { p_actor: user.id, p_proposal: proposal.id, p_version: version }),
    );
    return Response.json(await loadSaved(proposal.id));
  },
);
