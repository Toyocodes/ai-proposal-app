import { apiRoute } from "@/lib/api/apiRoute";
import { sendToClient } from "@/lib/client-email/sendToClient";
import { loadSaved } from "@/lib/proposals/loadProposals";
import { requireOwnProposal } from "@/lib/proposals/requireOwnProposal";

/** Room for the PDF and a slow answer from Gmail. */
export const maxDuration = 60;

/** Emails the client once. If Gmail refuses, the returned proposal says so. */
export const POST = apiRoute(
  { doing: "send this to the client", reassurance: "Nothing was sent." },
  async (_request, { params }: RouteContext<"/api/proposals/[id]/send">) => {
    const { user, proposal } = await requireOwnProposal((await params).id);
    await sendToClient(user, proposal.id);
    return Response.json(await loadSaved(proposal.id));
  },
);
