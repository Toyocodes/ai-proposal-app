import type { Tone } from "@/components/ui/tones";
import type { EmailContent } from "@/lib/email/content";
import type { EmailState, ReviewStatus } from "./review";

export const SECTION_KEYS = [
  "introduction",
  "proposed_solution",
  "deliverables",
  "timeline",
  "pricing",
  "next_steps",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export type ProposalStatus =
  | "draft"
  | "needs_input"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "sent"
  | "delivery_failed";

/** What the salesperson fills in. An empty string means "not provided". */
export type ProposalDetails = {
  client_name: string;
  client_email: string;
  company_name: string;
  /** YYYY-MM-DD */
  date_of_call: string;
  client_needs_summary: string;
  project_scope: string;
  goals_and_objectives: string;
  recommended_services: string;
  proposed_timeline: string;
  estimated_pricing: string;
  supporting_material: string;
};

/** Something in the text that isn't backed by the inputs. A person must resolve it. */
export type FactCheck = { text: string; reason: string };

export type ProposalSection = { key: SectionKey; body: string; checks: FactCheck[] };

/**
 * Something Claude wants the salesperson to know about one section, as Claude last wrote it. It goes
 * when that section changes. The client never sees it.
 */
export type ClaudeNote = { section: SectionKey; text: string };

export type ProposalProblem = { code: string; message: string; detail: string };

export type ActivityEntry = {
  id: number;
  message: string;
  actorName: string;
  level: "info" | "warning" | "error";
  /** The exact technical error, if there was one. */
  detail: string | null;
  at: string;
};

/** The latest email to the client. */
export type ClientEmail = {
  id: string;
  state: EmailState;
  /** The connection to Gmail dropped before it answered, as opposed to never recording a result. */
  noAnswer: boolean;
  to: string;
  at: string;
  /** The exact technical error, if there was one. */
  detail: string | null;
};

export type Proposal = {
  id: string;
  /** Goes up with every change, so an old tab can't overwrite newer text. */
  version: number;
  status: ProposalStatus;
  salespersonName: string;
  details: ProposalDetails;
  /** Empty until Claude has written the draft. */
  sections: ProposalSection[];
  claudeNotes: ClaudeNote[];
  /** Newest first. */
  activity: ActivityEntry[];
  isWriting: boolean;
  problem: ProposalProblem | null;
  /** The latest submission, unless it was taken back to edit. */
  review: ReviewStatus | null;
  clientEmail: ClientEmail | null;
  /** Only until it is first submitted. After that it is kept for the record. */
  canDelete: boolean;
  /** When Claude finished the first draft. */
  draftedAt: string | null;
  updatedAt: string;
};

/** The four status cards on My proposals. */
export type CardKey = "input" | "email" | "ready" | "waiting";
export type FilterKey = "needs_you" | "with_manager" | "sent";

/** One row of My proposals, already worded by the server. */
export type ProposalSummary = {
  id: string;
  companyName: string;
  clientName: string;
  status: { tone: Tone; label: string };
  nextStep: string;
  filters: FilterKey[];
  card: { key: CardKey; text: string } | null;
  /** It can change without this person doing anything, so the list keeps checking. */
  isLive: boolean;
  updatedAt: string;
};

/** Exactly what the client will receive. */
export type EmailPreview = EmailContent & { to: string; attachment: string };
