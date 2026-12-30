import { apiRoute } from "@/lib/api/apiRoute";
import { requireReview } from "@/lib/approvals/requireReview";
import { sendNotices } from "@/lib/notices/sendNotices";

export const maxDuration = 60;

/** "Email again": tells the salesperson about the decision if the first email failed. */
export const POST = apiRoute(
  { doing: "email the salesperson", reassurance: "Your decision is still saved." },
  async (_request, { params }: RouteContext<"/api/approvals/[id]/notify">) => {
    const { id } = await params;
    const { user, review } = await requireReview(id);
    await sendNotices(user.id, "decision_notice", review);
    return Response.json((await requireReview(id)).review);
  },
);
