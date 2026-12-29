import { z } from "zod";
import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { confirmCheck } from "@/lib/proposals/editSection";
import { loadSaved } from "@/lib/proposals/loadProposals";
import { requireOwnSection } from "@/lib/proposals/requireOwnProposal";

const confirmSchema = z.object({
  version: z.int("Reload the page and try again."),
  text: z.string("Choose what you checked.").min(1, "Choose what you checked."),
});

export const POST = apiRoute(
  { doing: "record that you checked this" },
  async (request, { params }: RouteContext<"/api/proposals/[id]/sections/[key]/confirm-check">) => {
    const { id, key } = await params;
    const { user, proposal, section } = await requireOwnSection(id, key);
    const { version, text } = await readBody(request, confirmSchema);
    await confirmCheck(user.id, proposal, version, section, text);
    return Response.json(await loadSaved(id));
  },
);
