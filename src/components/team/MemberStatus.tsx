import { StatusPill } from "@/components/ui/StatusPill";
import type { TeamMember } from "@/types/team";

/** Active, invited or deactivated, or what went wrong with their invitation. */
export function MemberStatus({ person: { status, inviteProblem } }: { person: TeamMember }) {
  if (inviteProblem) return <StatusPill tone="bad">{inviteProblem.label}</StatusPill>;
  if (status === "invited") return <StatusPill tone="info">Invited</StatusPill>;
  if (status === "deactivated") return <StatusPill tone="neutral">Deactivated</StatusPill>;
  return <StatusPill tone="ok">Active</StatusPill>;
}
