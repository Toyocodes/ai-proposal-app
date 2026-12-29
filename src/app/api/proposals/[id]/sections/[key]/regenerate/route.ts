import { z } from "zod";
import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { loadSaved } from "@/lib/proposals/loadProposals";
import { regenerateSection } from "@/lib/proposals/regenerateSection";
import { requireOwnSection } from "@/lib/proposals/requireOwnProposal";

/** Room for one retry of a slow Claude call, and shorter than the five-minute lock. */
export const maxDuration = 240;

const regenerateSchema = z.object({
  version: z.int("Reload the page and try again."),
  instruction: z
    .string("Tell Claude what to change.")
    .trim()
    .min(1, "Tell Claude what to change.")
    .max(1000, "Keep the instruction under 1,000 characters."),
});

export const POST = apiRoute(
  { doing: "rewrite this section", reassurance: "The old text is still there." },
  async (request, { params }: RouteContext<"/api/proposals/[id]/sections/[key]/regenerate">) => {
    const { id, key } = await params;
    const { user, proposal, section } = await requireOwnSection(id, key);
    const { version, instruction } = await readBody(request, regenerateSchema);
    await regenerateSection(user.id, proposal, version, section, instruction);
    return Response.json(await loadSaved(id));
  },
);
