import { apiRoute } from "@/lib/api/apiRoute";
import { requireReview } from "@/lib/approvals/requireReview";

export const GET = apiRoute(
  { doing: "load this proposal" },
  async (_request, { params }: RouteContext<"/api/approvals/[id]">) => {
    const { review } = await requireReview((await params).id);
    return Response.json(review);
  },
);
