import type { Metadata } from "next";
import { TeamScreen } from "@/components/team/TeamScreen";
import { requirePageRole } from "@/lib/auth/requirePageRole";
import { greeting } from "@/lib/format/greeting";

export const metadata: Metadata = { title: "Team | Koya Proposals" };

export default async function TeamPage() {
  const user = await requirePageRole("admin", "manager");
  const isAdmin = user.role === "admin";
  // This is an admin's home page. A manager is greeted on Approvals.
  return <TeamScreen isAdmin={isAdmin} title={isAdmin ? greeting(user.fullName) : "Team"} />;
}
