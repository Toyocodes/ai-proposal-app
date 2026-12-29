import "server-only";
import { RouteError } from "@/lib/api/RouteError";
import { generateDraft } from "@/lib/claude/generateDraft";
import { explainFailure, technicalDetail } from "@/lib/errors/explainFailure";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { Proposal } from "@/types/proposal";
import { countIssues, statusFor } from "./countIssues";
import { DAILY_CLAUDE_LIMIT, throwIfRefused } from "./refusals";

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function describeDraft({ gaps, checks }: { gaps: number; checks: number }) {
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
  throwIfRefused(started);

  const result = await generateDraft(proposal.details);
  const tokens = {
    p_usage: started.usage_id,
    p_input_tokens: result.usage.input,
    p_output_tokens: result.usage.output,
  };
  const fail = async (reason: string, message: string, detail: string, canRetry: boolean) => {
    console.error(`[claude] draft for ${proposal.id} failed (${reason}): ${detail}`);
    await callDatabase("fail_draft", { ...base, ...tokens, p_outcome: reason, p_message: message, p_detail: detail });
    return new RouteError(502, "draft_failed", message, canRetry, detail);
  };

  if (!result.ok) {
    const { reason, explanation, detail, canRetry } = result;
    const message = `Claude couldn't write the draft because ${explanation}. Your details are saved.`;
    throw await fail(reason, message, detail, canRetry);
  }

  const { sections, notes } = result.value;
  try {
    await callDatabase("save_draft", {
      ...base,
      ...tokens,
      p_sections: sections,
      p_notes: notes,
      p_status: statusFor(proposal.details, sections),
      p_message: describeDraft(countIssues(proposal.details, sections)),
    });
  } catch (error) {
    const message = `Claude wrote the draft, but we couldn't save it because ${explainFailure(error)}. Your details are saved.`;
    throw await fail("save_failed", message, technicalDetail(error), true);
  }
}
