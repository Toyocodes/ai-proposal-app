import { z } from "zod";
import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { loadSaved } from "@/lib/proposals/loadProposals";
import { throwIfRefused } from "@/lib/proposals/refusals";
import { requireOwnProposal } from "@/lib/proposals/requireOwnProposal";
import { callDatabase } from "@/lib/supabase/callDatabase";

const resolveSchema = z.object({
  emailId: z.uuid("Reload the page and try again."),
  wasSent: z.boolean("Choose whether it was sent."),
});

/** The salesperson checked Gmail and says whether an unconfirmed email went out. */
export const POST = apiRoute(
  { doing: "save your answer", reassurance: "Nothing was changed." },
  async (request, { params }: RouteContext<"/api/proposals/[id]/resolve-send">) => {
    const { user, proposal } = await requireOwnProposal((await params).id);
    const { emailId, wasSent } = await readBody(request, resolveSchema);
    throwIfRefused(
      await callDatabase<object>("resolve_client_email", {
        p_actor: user.id,
        p_proposal: proposal.id,
        p_email: emailId,
        p_was_sent: wasSent,
      }),
    );
    return Response.json(await loadSaved(proposal.id));
  },
);
