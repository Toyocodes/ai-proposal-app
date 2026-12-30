import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { requireRole } from "@/lib/auth/requireRole";
import { intakeSchema } from "@/lib/proposals/intakeSchema";
import { listProposals } from "@/lib/proposals/listProposals";
import { throwIfRefused } from "@/lib/proposals/refusals";
import { callDatabase } from "@/lib/supabase/callDatabase";

export const GET = apiRoute({ doing: "load your proposals" }, async () => {
  const user = await requireRole("salesperson");
  return Response.json(await listProposals(user.id));
});

export const POST = apiRoute(
  { doing: "save this proposal", reassurance: "Your answers are still here." },
  async (request) => {
    const user = await requireRole("salesperson");
    const details = await readBody(request, intakeSchema);
    const result = await callDatabase<{ id: string } | { error: string }>("create_proposal", {
      p_actor: user.id,
      p_details: details,
    });
    throwIfRefused(result);
    return Response.json({ id: result.id }, { status: 201 });
  },
);
