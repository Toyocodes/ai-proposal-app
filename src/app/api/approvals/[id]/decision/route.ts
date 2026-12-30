import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { decideReview, decisionSchema } from "@/lib/approvals/decideReview";
import { requireReview } from "@/lib/approvals/requireReview";

export const maxDuration = 60;

export const POST = apiRoute(
  { doing: "save your decision", reassurance: "Nothing has changed. Your comment is still in the box." },
  async (request, { params }: RouteContext<"/api/approvals/[id]/decision">) => {
    const { id } = await params;
    const { user, review } = await requireReview(id);
    await decideReview(user.id, review, await readBody(request, decisionSchema));
    return Response.json((await requireReview(id)).review);
  },
);
