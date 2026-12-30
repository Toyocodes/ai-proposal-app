import "server-only";
import { settledState } from "@/lib/approvals/reviewStatus";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { ActivityEntry } from "@/types/proposal";
import type { EmailState } from "@/types/review";
import type { OpenProposal, Team, TeamMember } from "@/types/team";
import { ROLES, type CurrentUser, type Role } from "@/types/user";

type PersonRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  is_active: boolean;
  has_joined: boolean;
  is_protected: boolean;
  open_proposals: OpenProposal[];
  invite: { state: EmailState; updated_at: string; detail: string | null } | null;
};

function findInviteProblem({ invite, is_active, has_joined }: PersonRow): TeamMember["inviteProblem"] {
  if (!is_active || has_joined) return null;
  const state = invite && settledState(invite);
  if (state === "sent" || state === "sending") return null;
  const detail = invite?.detail ?? null;
  return state === "unknown"
    ? { label: "Invitation not confirmed", message: "We can't confirm that their invitation was sent. Ask them, or send a new link.", detail }
    : { label: "Invitation not sent", message: "Their invitation wasn't sent, so they can't log in yet. Send a new link.", detail };
}

function toMember(row: PersonRow, viewer: CurrentUser): TeamMember {
  const isYou = row.id === viewer.id;
  const isAdmin = viewer.role === "admin";
  const status = !row.is_active ? "deactivated" : row.has_joined ? "active" : "invited";
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status,
    isYou,
    isProtected: row.is_protected,
    openProposals: row.open_proposals,
    needsNewOwner: row.open_proposals.length > 0 && !(row.is_active && row.role === "salesperson"),
    inviteProblem: findInviteProblem(row),
    canManage: isAdmin && !isYou && !row.is_protected,
    canInvite: status === "invited" && !row.is_protected && (isAdmin || row.role === "salesperson"),
  };
}

/** The database checks that this person may see the Team page, and leaves out what they may not see. */
export async function loadTeam(viewer: CurrentUser): Promise<Team> {
  const team = await callDatabase<{ hasManager: boolean; people: PersonRow[]; activity: ActivityEntry[] } | null>("list_team", {
    p_actor: viewer.id,
  });
  if (!team) throw new Error("The database didn't return the team.");
  return {
    people: team.people.map((row) => toMember(row, viewer)),
    hasManager: team.hasManager,
    addableRoles: viewer.role === "admin" ? [...ROLES] : ["salesperson"],
    isAdmin: viewer.role === "admin",
    activity: team.activity,
  };
}
