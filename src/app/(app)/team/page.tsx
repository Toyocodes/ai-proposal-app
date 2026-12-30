import type { Metadata } from "next";
import { TeamScreen } from "@/components/team/TeamScreen";
import { requirePageRole } from "@/lib/auth/requirePageRole";

export const metadata: Metadata = { title: "Team | Koya Proposals" };

export default async function TeamPage() {
  const user = await requirePageRole("admin", "manager");
  return <TeamScreen isAdmin={user.role === "admin"} />;
}
