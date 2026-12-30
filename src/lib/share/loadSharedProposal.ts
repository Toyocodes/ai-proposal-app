import "server-only";
import { cache } from "react";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { Snapshot } from "@/types/review";
import type { SharedProposal } from "@/types/shared";

const TOKEN = /^[\w-]{40,100}$/;

/** The approved proposal behind a client's link, or null if the link is wrong or no longer works. */
export const loadSharedProposal = cache(
  async (token: string): Promise<(SharedProposal & { proposalId: string }) | null> => {
    if (!TOKEN.test(token)) return null;
    const found = await callDatabase<{ proposal_id: string; snapshot: Snapshot; approved_at: string } | null>(
      "shared_proposal",
      { p_token: token },
    );
    return found && { proposalId: found.proposal_id, snapshot: found.snapshot, approvedAt: found.approved_at };
  },
);
