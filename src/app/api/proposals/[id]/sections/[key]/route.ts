import { z } from "zod";
import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { editSection } from "@/lib/proposals/editSection";
import { intakeSchema } from "@/lib/proposals/intakeSchema";
import { loadSaved } from "@/lib/proposals/loadProposals";
import { requireOwnSection } from "@/lib/proposals/requireOwnProposal";

const editSchema = z.object({
  version: z.int("Reload the page and try again."),
  body: z
    .string("Type the text for this section.")
    .trim()
    .min(1, "This wasn't saved, because the section can't be empty.")
    .max(20_000, "This wasn't saved, because it's longer than 20,000 characters."),
  /** Details shown in this section, such as the price. */
  details: intakeSchema
    .pick({
      project_scope: true,
      goals_and_objectives: true,
      recommended_services: true,
      proposed_timeline: true,
      estimated_pricing: true,
    })
    .partial()
    .default({}),
});

export const PATCH = apiRoute(
  { doing: "save this section", reassurance: "Your text is still in the box." },
  async (request, { params }: RouteContext<"/api/proposals/[id]/sections/[key]">) => {
    const { id, key } = await params;
    const { user, proposal, section } = await requireOwnSection(id, key);
    const { version, body, details } = await readBody(request, editSchema);
    await editSection(user.id, proposal, version, section, { text: body, details });
    return Response.json(await loadSaved(id));
  },
);
