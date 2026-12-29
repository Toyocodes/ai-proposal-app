import "server-only";
import { z } from "zod";
import { RouteError } from "@/lib/api/RouteError";
import { requireRole } from "@/lib/auth/requireRole";
import { SECTION_KEYS, type ProposalSection } from "@/types/proposal";
import { loadProposal } from "./loadProposals";

/** For API routes: the logged-in salesperson and their proposal. Someone else's looks like it doesn't exist. */
export async function requireOwnProposal(id: string) {
  const user = await requireRole("salesperson");
  const proposal = await loadProposal(id);
  if (!proposal) {
    throw new RouteError(404, "not_found", "We couldn't find this proposal. It may have been moved to someone else.");
  }
  return { user, proposal };
}

export async function requireOwnSection(id: string, key: string) {
  const { user, proposal } = await requireOwnProposal(id);
  const section: ProposalSection | undefined = z.enum(SECTION_KEYS).safeParse(key).success
    ? proposal.sections.find((candidate) => candidate.key === key)
    : undefined;
  if (!section) throw new RouteError(404, "no_section", "This section doesn't exist yet. Generate the draft first.");
  return { user, proposal, section };
}
