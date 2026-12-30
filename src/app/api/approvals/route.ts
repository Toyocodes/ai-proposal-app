import { apiRoute } from "@/lib/api/apiRoute";
import { loadReviews } from "@/lib/approvals/loadReview";
import { requireRole } from "@/lib/auth/requireRole";

export const GET = apiRoute({ doing: "load the proposals waiting for you" }, async () => {
  const user = await requireRole("manager");
  return Response.json(await loadReviews(user.id));
});
