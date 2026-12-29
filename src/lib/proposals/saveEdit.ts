import "server-only";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { Proposal, ProposalDetails, ProposalSection } from "@/types/proposal";
import { statusFor } from "./countIssues";
import { throwIfRefused } from "./refusals";

export type Edit = {
  actorId: string;
  /** The version the person was looking at. The database refuses to overwrite a newer one. */
  version: number;
  event: string;
  message: string;
  details?: Partial<ProposalDetails>;
  /** Only the sections that change. The others are never written. */
  sections?: (ProposalSection & { written_by?: "claude" | "person" })[];
  notes?: string[];
  usage?: { id: number; input: number; output: number };
};

/** The one way a draft is changed: it works out the new status and saves everything together. */
export async function saveEdit(proposal: Proposal, edit: Edit): Promise<void> {
  const { actorId, version, event, message, details, sections = [], notes, usage } = edit;
  const after = proposal.sections.map((section) => sections.find(({ key }) => key === section.key) ?? section);

  const result = await callDatabase<object>("save_edit", {
    p_actor: actorId,
    p_proposal: proposal.id,
    p_version: version,
    p_edit: {
      event,
      message,
      details,
      notes,
      usage,
      sections: sections.map((section) => ({ written_by: "person", ...section })),
      status: statusFor({ ...proposal.details, ...details }, after),
    },
  });
  throwIfRefused(result);
}
