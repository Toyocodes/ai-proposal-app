import { z } from "zod";
import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { requireUser } from "@/lib/auth/requireRole";
import { updatePerson } from "@/lib/team/updatePerson";
import { ROLES } from "@/types/user";
import { requirePersonId } from "@/lib/team/requirePersonId";

const changeSchema = z.union(
  [z.strictObject({ role: z.enum(ROLES) }), z.strictObject({ isActive: z.boolean() })],
  "Choose a role, or whether this person is active.",
);

/** Changes a role, or deactivates or reactivates someone. */
export const PATCH = apiRoute(
  { doing: "change this person", reassurance: "Nothing was changed. Try again." },
  async (request, { params }: RouteContext<"/api/team/[id]">) => {
    const user = await requireUser();
    const id = requirePersonId((await params).id);
    return Response.json(await updatePerson(user, id, await readBody(request, changeSchema)));
  },
);
