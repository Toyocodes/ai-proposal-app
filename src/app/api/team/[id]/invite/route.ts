import { apiRoute } from "@/lib/api/apiRoute";
import { requireUser } from "@/lib/auth/requireRole";
import { callDatabase } from "@/lib/supabase/callDatabase";
import { throwIfRefused } from "@/lib/team/refusals";
import { requirePersonId } from "@/lib/team/requirePersonId";
import { sendInvite, type ReservedInvite } from "@/lib/team/sendInvite";

export const maxDuration = 60;

/** "Send a new link". The old one stops working. */
export const POST = apiRoute(
  { doing: "send a new link" },
  async (_request, { params }: RouteContext<"/api/team/[id]/invite">) => {
    const user = await requireUser();
    const id = requirePersonId((await params).id);
    const invite = await callDatabase<ReservedInvite | { error: string }>("start_invite", { p_actor: user.id, p_person: id });
    throwIfRefused(invite);
    return Response.json(await sendInvite(invite, user.fullName, id));
  },
);
