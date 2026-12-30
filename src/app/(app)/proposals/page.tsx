import type { Metadata } from "next";
import { ProposalsScreen } from "@/components/proposals/list/ProposalsScreen";
import { requirePageRole } from "@/lib/auth/requirePageRole";
import { greeting } from "@/lib/format/greeting";

export const metadata: Metadata = { title: "My proposals | Koya Proposals" };

export default async function ProposalsPage() {
  const user = await requirePageRole("salesperson");
  return <ProposalsScreen greeting={greeting(user.fullName)} />;
}
