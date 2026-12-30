import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReviewScreen } from "@/components/approvals/ReviewScreen";
import { loadReview } from "@/lib/approvals/loadReview";
import { requirePageRole } from "@/lib/auth/requirePageRole";

export const metadata: Metadata = { title: "Approve a proposal | Koya Proposals" };

export default async function ReviewPage({ params }: PageProps<"/approvals/[id]">) {
  const user = await requirePageRole("manager");
  const review = await loadReview((await params).id, user.id);
  if (!review) notFound();
  return <ReviewScreen initial={review} />;
}
