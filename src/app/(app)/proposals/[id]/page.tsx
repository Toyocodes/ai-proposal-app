import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProposalScreen } from "@/components/proposals/editor/ProposalScreen";
import { requirePageRole } from "@/lib/auth/requirePageRole";
import { loadProposal } from "@/lib/proposals/loadProposals";

export const metadata: Metadata = { title: "Proposal | Koya Proposals" };

export default async function ProposalPage({ params }: PageProps<"/proposals/[id]">) {
  await requirePageRole("salesperson");
  const proposal = await loadProposal((await params).id);
  if (!proposal) notFound();
  return <ProposalScreen initial={proposal} />;
}
