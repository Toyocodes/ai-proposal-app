import type { Metadata } from "next";
import { ProposalsList } from "@/components/proposals/list/ProposalsList";
import { PageHeader } from "@/components/ui/PageHeader";
import { requirePageRole } from "@/lib/auth/requirePageRole";
import { greeting } from "@/lib/format/greeting";

export const metadata: Metadata = { title: "My proposals | Koya Proposals" };

export default async function ProposalsPage() {
  const user = await requirePageRole("salesperson");
  return (
    <>
      <PageHeader title={greeting(user.fullName)} description="Your proposals, newest first." />
      <ProposalsList />
    </>
  );
}
