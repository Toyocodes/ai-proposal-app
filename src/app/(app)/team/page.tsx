import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requirePageRole } from "@/lib/auth/requirePageRole";

export const metadata: Metadata = { title: "Team | Koya Proposals" };

// Phase 10 adds the people list and actions, and lets managers in to add salespeople.
export default async function TeamPage() {
  await requirePageRole("admin");
  return (
    <>
      <PageHeader title="Team" description="The people who use Koya Proposals will appear here." />
      <Card title="People" description="Managing people isn't available yet." />
    </>
  );
}
