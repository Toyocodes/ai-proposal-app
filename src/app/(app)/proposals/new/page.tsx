import type { Metadata } from "next";
import { IntakeForm } from "@/components/proposals/form/IntakeForm";
import { BackLink } from "@/components/ui/BackLink";
import { PageHeader } from "@/components/ui/PageHeader";
import { requirePageRole } from "@/lib/auth/requirePageRole";

export const metadata: Metadata = { title: "New proposal | Koya Proposals" };

export default async function NewProposalPage() {
  const user = await requirePageRole("salesperson");
  return (
    <>
      <BackLink href="/proposals">My proposals</BackLink>
      <PageHeader title="New proposal" description="Fill in what was agreed on the call. Leave the rest blank." />
      <IntakeForm salespersonName={user.fullName} />
    </>
  );
}
