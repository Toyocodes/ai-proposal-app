import type { ActivityEntry, ProposalDetails, ProposalSection } from "./proposal";

/** The frozen copy a manager approves. The client page, the PDF and the client email all use it. */
export type Snapshot = {
  salesperson_name: string;
  details: ProposalDetails;
  sections: Omit<ProposalSection, "checks">[];
};

/** "unknown" means the connection dropped, so nobody can say whether the email went. */
export type EmailState = "sending" | "sent" | "failed" | "unknown";

/** An email to a member of staff about a submission or a decision. */
export type Notice = { name: string; state: EmailState; detail: string | null };

/** Where a proposal's latest submission stands. */
export type ReviewStatus = {
  id: string;
  submittedAt: string;
  submittedByName: string;
  decision: "approved" | "rejected" | null;
  decidedAt: string | null;
  decidedByName: string | null;
  comment: string | null;
  /** Only an approved proposal has a client link. */
  shareToken: string | null;
  managerNotices: Notice[];
  decisionNotices: Notice[];
};

/** Everything on the manager's approval page. */
export type Review = ReviewStatus & {
  proposalId: string;
  snapshot: Snapshot;
  /** The salesperson took it back to edit. */
  isCancelled: boolean;
  /** A later submission of the same proposal, if there is one. */
  newerReviewId: string | null;
  isOwn: boolean;
  /** The salesperson has been deactivated or given another role, so nobody can act on the decision. */
  needsNewOwner: boolean;
  activity: ActivityEntry[];
};

export type ReviewSummary = {
  id: string;
  companyName: string;
  clientName: string;
  salespersonName: string;
  price: string;
  submittedAt: string;
  decision: "approved" | "rejected" | null;
  decidedAt: string | null;
  decidedByName: string | null;
  /** The manager who decided last time and was emailed about this one. Others can still step in. */
  reviewer: { name: string; isYou: boolean } | null;
  isCancelled: boolean;
  isOwn: boolean;
  notEmailed: boolean;
};

export type ReviewLists = { waiting: ReviewSummary[]; decided: ReviewSummary[] };
