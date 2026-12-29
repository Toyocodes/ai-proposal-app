import "server-only";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import { CLAUDE_MODEL, createClaudeClient } from "./client";

export type TokenUsage = { input: number; output: number };

export type ClaudeResult<T> =
  | { ok: true; value: T; usage: TokenUsage }
  /** `reason` is a short code for our records, `detail` the exact technical cause. */
  | { ok: false; reason: string; detail: string; usage: TokenUsage };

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
      const reason = message.stop_reason ?? "no_stop_reason";
      return { ok: false, reason, detail: `Claude stopped early: ${reason} (${message.id})`, usage };
    }
    const text = message.content.map((block) => (block.type === "text" ? block.text : "")).join("");
    return { ok: true, value: schema.parse(JSON.parse(text)), usage };
  } catch (error) {
    const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return { ok: false, reason: "error", detail: detail.slice(0, 2000), usage };
  }
}
