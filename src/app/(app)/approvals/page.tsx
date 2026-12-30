import type { Metadata } from "next";
import { ApprovalsScreen } from "@/components/approvals/ApprovalsScreen";
import { requirePageRole } from "@/lib/auth/requirePageRole";

export const metadata: Metadata = { title: "Approvals | Koya Proposals" };

export default async function ApprovalsPage() {
  await requirePageRole("manager");
  return <ApprovalsScreen />;
}
