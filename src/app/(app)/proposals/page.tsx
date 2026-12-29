import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requirePageRole } from "@/lib/auth/requirePageRole";
import { greeting } from "@/lib/format/greeting";

export const metadata: Metadata = { title: "My proposals | Koya Proposals" };

// Phase 3 adds New proposal, and Phase 8 adds the status cards and table.
export default async function ProposalsPage() {
  const user = await requirePageRole("salesperson");
  return (
    <>
      <PageHeader title={greeting(user.fullName)} description="Your proposals will appear here." />
      <Card title="All proposals" description="Creating proposals isn't available yet." />
    </>
  );
}
