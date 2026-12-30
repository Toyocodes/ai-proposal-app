import "server-only";
import { RouteError } from "@/lib/api/RouteError";
import { rewriteSection } from "@/lib/claude/rewriteSection";
import { explainFailure, technicalDetail } from "@/lib/errors/explainFailure";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { Proposal, ProposalSection } from "@/types/proposal";
import { setInBox, splitRequest } from "./boxRequests";
import { tidyNotes } from "./claudeNotes";
import { DAILY_CLAUDE_LIMIT, throwIfRefused } from "./refusals";
import { saveEdit } from "./saveEdit";
import { SECTION_TITLES } from "./sectionTitles";
import { isBoxSection, VALUE_BOXES } from "./sentence";

const UNCHANGED = "The old text is still there.";

/** The price and timeline have one value each, in a box that only a person changes. */
function refuseBoxRequest({ key }: ProposalSection, instruction: string) {
  if (isBoxSection(key)) {
    const { noun, title } = VALUE_BOXES[key];
    const message = `${title} can't be regenerated, because only you can set the ${noun}. Choose Edit under ${title} instead.`;
    throw new RouteError(422, "edit_only", message);
  }
  const { boxes } = splitRequest(instruction);
  if (boxes.length > 0) {
    throw new RouteError(422, "set_in_box", `Nothing was sent to Claude. ${boxes.map(setInBox).join(" ")}`);
  }
}

/** Locks the proposal, asks Claude once, then replaces this one section or leaves it as it was. */
export async function regenerateSection(
  actorId: string,
  proposal: Proposal,
  version: number,
  section: ProposalSection,
  instruction: string,
) {
  refuseBoxRequest(section, instruction);
  const title = SECTION_TITLES[section.key];
  const base = { p_actor: actorId, p_proposal: proposal.id };
  const started = await callDatabase<{ usage_id: number } | { error: string }>("start_section", {
    ...base,
    p_version: version,
    p_key: section.key,
    p_daily_limit: DAILY_CLAUDE_LIMIT,
  });
  throwIfRefused(started);

  const result = await rewriteSection(proposal.details, section, instruction);
  const fail = async (reason: string, message: string, detail: string, canRetry: boolean) => {
    console.error(`[claude] ${section.key} for ${proposal.id} failed (${reason}): ${detail}`);
    await callDatabase("fail_section", {
      ...base,
      p_usage: started.usage_id,
      p_input_tokens: result.usage.input,
      p_output_tokens: result.usage.output,
      p_outcome: reason,
      p_message: message,
      p_detail: detail,
    });
    return new RouteError(502, "section_failed", message, canRetry, detail);
  };

  if (!result.ok) {
    const { reason, explanation, detail, canRetry } = result;
    throw await fail(reason, `Claude couldn't rewrite ${title} because ${explanation}. ${UNCHANGED}`, detail, canRetry);
  }
  try {
    await saveEdit(proposal, {
      actorId,
      version,
      event: "section_regenerated",
      message: `${title} regenerated: “${instruction}”`,
      sections: [{ ...result.value.section, written_by: "claude" }],
      newNotes: tidyNotes(result.value.notes.map((text) => ({ section: section.key, text }))).slice(0, 3),
      usage: { id: started.usage_id, ...result.usage },
    });
  } catch (error) {
    const reason = error instanceof RouteError ? error.message : `we couldn't save it because ${explainFailure(error)}.`;
    const message = `Claude rewrote ${title}, but ${error instanceof RouteError ? "it wasn't used. " : ""}${reason} ${UNCHANGED}`;
    throw await fail("save_failed", message, technicalDetail(error), true);
  }
}
