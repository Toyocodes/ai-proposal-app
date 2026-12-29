import "server-only";
import { RouteError } from "@/lib/api/RouteError";
import { generateDraft } from "@/lib/claude/generateDraft";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { Proposal } from "@/types/proposal";
import { findGaps } from "./findGaps";

const DAILY_CLAUDE_LIMIT = 40;
const FAILED = "Claude couldn't write the draft. Your details are saved. Try again.";

const REFUSALS: Record<string, [status: number, message: string]> = {
  not_allowed: [403, "Your account isn't allowed to do this."],
  not_found: [404, "We couldn't find this proposal."],
  already_drafted: [409, "This proposal already has a draft. Reload to see it."],
  busy: [409, "Claude is already writing this draft. Give it a minute."],
  daily_limit: [429, "You've reached today's limit for Claude drafts. Your details are saved, so you can try again tomorrow."],
};

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function describeDraft(gaps: number, checks: number) {
  const issues = [
    gaps && count(gaps, "detail missing", "details missing"),
    checks && count(checks, "fact to check", "facts to check"),
  ].filter(Boolean);
  return issues.length ? `Draft written by Claude: ${issues.join(", ")}` : "Draft written by Claude";
}

/** Locks the proposal, asks Claude once, then saves the draft or the failure. */
export async function draftProposal(actorId: string, proposal: Proposal): Promise<void> {
  const base = { p_actor: actorId, p_proposal: proposal.id };
  const started = await callDatabase<{ usage_id: number } | { error: string }>("start_draft", {
    ...base,
    p_daily_limit: DAILY_CLAUDE_LIMIT,
  });
  if ("error" in started) {
    const [status, message] = REFUSALS[started.error] ?? [500, FAILED];
    throw new RouteError(status, started.error, message);
  }

  const result = await generateDraft(proposal.details);
  const tokens = {
    p_usage: started.usage_id,
    p_input_tokens: result.usage.input,
    p_output_tokens: result.usage.output,
  };
  const fail = (reason: string, detail: string) => {
    console.error(`[claude] draft for ${proposal.id} failed (${reason}): ${detail}`);
    return callDatabase("fail_draft", { ...base, ...tokens, p_outcome: reason, p_message: FAILED, p_detail: detail });
  };

  if (!result.ok) {
    await fail(result.reason, result.detail);
    throw new RouteError(502, "claude_failed", FAILED, true);
  }

  const { sections, notes } = result.value;
  const gaps = findGaps(proposal.details).length;
  const checks = sections.reduce((total, section) => total + section.checks.length, 0);
  try {
    await callDatabase("save_draft", {
      ...base,
      ...tokens,
      p_sections: sections,
      p_notes: notes,
      p_status: gaps + checks > 0 ? "needs_input" : "draft",
      p_message: describeDraft(gaps, checks),
    });
  } catch (error) {
    await fail("save_failed", error instanceof Error ? error.message : String(error));
    throw new RouteError(500, "save_failed", FAILED, true);
  }
}
