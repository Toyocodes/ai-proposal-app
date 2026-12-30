import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { requireRole, requireUser } from "@/lib/auth/requireRole";
import { addPerson, newPersonSchema } from "@/lib/team/addPerson";
import { loadTeam } from "@/lib/team/loadTeam";

export const maxDuration = 60;

export const GET = apiRoute({ doing: "load the team" }, async () => {
  return Response.json(await loadTeam(await requireRole("admin", "manager")));
});

/** The database decides who may add which role, so a refused attempt is logged as well. */
export const POST = apiRoute({ doing: "add this person", reassurance: "Nothing was saved." }, async (request) => {
  const user = await requireUser();
  return Response.json(await addPerson(user, await readBody(request, newPersonSchema)));
});
