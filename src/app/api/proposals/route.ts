import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { RouteError } from "@/lib/api/RouteError";
import { requireRole } from "@/lib/auth/requireRole";
import { intakeSchema } from "@/lib/proposals/intakeSchema";
import { loadProposals } from "@/lib/proposals/loadProposals";
import { callDatabase } from "@/lib/supabase/callDatabase";

export const GET = apiRoute(async () => {
  await requireRole("salesperson");
  return Response.json(await loadProposals());
});

export const POST = apiRoute(async (request) => {
  const user = await requireRole("salesperson");
  const details = await readBody(request, intakeSchema);
  const result = await callDatabase<{ id: string } | { error: string }>("create_proposal", {
    p_actor: user.id,
    p_details: details,
  }).catch((error) => {
    console.error("[proposals] create failed", error);
    throw new RouteError(500, "not_saved", "We couldn't save this. Your answers are still here. Try again.", true);
  });
  if ("error" in result) throw new RouteError(403, result.error, "Your account isn't allowed to do this.");
  return Response.json({ id: result.id }, { status: 201 });
});
