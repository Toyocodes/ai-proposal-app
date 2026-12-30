import { z } from "zod";
import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { requireUser } from "@/lib/auth/requireRole";
import { reassignProposals } from "@/lib/team/reassignProposals";
import { requirePersonId } from "@/lib/team/requirePersonId";

const reassignSchema = z.object({ newOwnerId: z.uuid("Choose who should take over.") });

/** Moves all of someone's open proposals to another salesperson. */
export const POST = apiRoute(
  { doing: "move these proposals", reassurance: "Nothing was changed. Try again." },
  async (request, { params }: RouteContext<"/api/team/[id]/reassign">) => {
    const user = await requireUser();
    const id = requirePersonId((await params).id);
    const { newOwnerId } = await readBody(request, reassignSchema);
    return Response.json(await reassignProposals(user, id, newOwnerId));
  },
);
