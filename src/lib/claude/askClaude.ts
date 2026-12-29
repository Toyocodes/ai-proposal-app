import "server-only";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import { technicalDetail } from "@/lib/errors/explainFailure";
import { CLAUDE_MODEL, createClaudeClient } from "./client";
import { explainClaudeError, explainStop, type ClaudeFailure } from "./explainClaudeError";

export type TokenUsage = { input: number; output: number };

export type ClaudeResult<T> =
  | { ok: true; value: T; usage: TokenUsage }
  /** `detail` is the exact technical cause. */
  | ({ ok: false; detail: string; usage: TokenUsage } & ClaudeFailure);

type Request<T> = { system: string; prompt: string; schema: z.ZodType<T>; maxTokens: number };

/** One call to Claude with a fixed JSON shape. Never throws: a failure is a result with a reason. */
export async function askClaude<T>({ system, prompt, schema, maxTokens }: Request<T>): Promise<ClaudeResult<T>> {
  let usage: TokenUsage = { input: 0, output: 0 };
  try {
    const message = await createClaudeClient().messages.create({
      model: CLAUDE_MODEL,
      max_tokens: maxTokens,
      system,
      messages: [{ role: "user", content: prompt }],
      output_config: { effort: "low", format: zodOutputFormat(schema) },
    });
    usage = { input: message.usage.input_tokens, output: message.usage.output_tokens };

    // Anything else means the answer was cut off or declined, so it can't be trusted.
    if (message.stop_reason !== "end_turn") {
      const detail = `Claude stopped early: ${message.stop_reason} (${message.id})`;
      return { ok: false, ...explainStop(message.stop_reason), detail, usage };
    }
    const text = message.content.map((block) => (block.type === "text" ? block.text : "")).join("");
    return { ok: true, value: schema.parse(JSON.parse(text)), usage };
  } catch (error) {
    return { ok: false, ...explainClaudeError(error), detail: technicalDetail(error), usage };
  }
}
