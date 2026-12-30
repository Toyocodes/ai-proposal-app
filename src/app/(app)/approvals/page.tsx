import type { Metadata } from "next";
import { ApprovalsScreen } from "@/components/approvals/ApprovalsScreen";
import { requirePageRole } from "@/lib/auth/requirePageRole";
import { greeting } from "@/lib/format/greeting";

export const metadata: Metadata = { title: "Approvals | Koya Proposals" };

export default async function ApprovalsPage() {
  const user = await requirePageRole("manager");
  return <ApprovalsScreen greeting={greeting(user.fullName)} />;
}
