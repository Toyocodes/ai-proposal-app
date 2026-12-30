import type { ActivityEntry, ProposalStatus } from "./proposal";
import type { Role } from "./user";

export type OpenProposal = { company: string; client: string; status: ProposalStatus };

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** "invited" means they haven't set their password yet. */
  status: "active" | "invited" | "deactivated";
  isYou: boolean;
  /** One of the three accounts behind the demo buttons, which can't be changed. */
  isProtected: boolean;
  /** Everything not sent yet. Only admins are told. */
  openProposals: OpenProposal[];
  /** They have open proposals but can't work on them any more. */
  needsNewOwner: boolean;
  /** Why their latest invitation may not have arrived, if so. */
  inviteProblem: { label: string; message: string; detail: string | null } | null;
  /** What the person looking may do. The server checks again. */
  canManage: boolean;
  canInvite: boolean;
};

export type Team = {
  people: TeamMember[];
  /** Someone who can approve: an active manager who has set their password. */
  hasManager: boolean;
  /** The roles the person looking may add. */
  addableRoles: Role[];
  isAdmin: boolean;
  activity: ActivityEntry[];
};

/** What an action on the Team page did. "bad" means it was saved, but something still needs doing. */
export type TeamNotice = { tone: "ok" | "bad"; text: string; detail?: string; personId?: string };
