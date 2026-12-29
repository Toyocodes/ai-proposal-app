import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requirePageRole } from "@/lib/auth/requirePageRole";

export const metadata: Metadata = { title: "Approvals | Koya Proposals" };

// Phase 5 adds the list of proposals waiting for a decision.
export default async function ApprovalsPage() {
  await requirePageRole("manager");
  return (
    <>
      <PageHeader title="Approvals" description="Proposals waiting for your decision will appear here." />
      <Card title="Waiting for you" description="Approving proposals isn't available yet." />
    </>
  );
}
