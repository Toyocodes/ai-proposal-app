import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

export type ClaudeFailure = {
  /** Short code for our records. */
  reason: string;
  /** Finishes the sentence "Claude couldn't write this because ...". */
  explanation: string;
  /** False when trying again can't help until someone fixes the cause. */
  canRetry: boolean;
};

const failure = (reason: string, explanation: string, canRetry = true): ClaudeFailure => ({
  reason,
  explanation,
  canRetry,
});

/** Claude answered, but the answer can't be used. */
export function explainStop(stopReason: string | null): ClaudeFailure {
  switch (stopReason) {
    case "max_tokens":
    case "model_context_window_exceeded":
      return failure("cut_off", "its answer was too long and got cut off. Shorter notes may help");
    case "refusal":
      return failure("declined", "it declined this request. Check your notes for anything unusual", false);
    default:
      return failure("stopped_early", "it stopped before finishing");
  }
}

export function explainClaudeError(error: unknown): ClaudeFailure {
  if (error instanceof Anthropic.APIConnectionTimeoutError) {
    return failure("timeout", "it took too long to answer");
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return failure("unreachable", "the app couldn't connect to Claude");
  }
  if (error instanceof Anthropic.APIError) {
    if (/credit balance|usage limit/i.test(error.message)) {
      return failure("no_credit", "the Claude account has run out of credit. Whoever manages the app needs to top it up", false);
    }
    if (error.status === 401) {
      return failure("key_rejected", "the API key was rejected. Whoever manages the app needs to check it", false);
    }
    if (error.status === 403) {
      return failure("not_permitted", "the API key isn't allowed to use this Claude model. Whoever manages the app needs to check it", false);
    }
    if (error.status === 404) {
      return failure("model_missing", "the Claude model wasn't found. Whoever manages the app needs to check it", false);
    }
    if (error.status === 429) return failure("rate_limited", "too many requests were sent at once. Wait a minute");
    if (error.status === 529) return failure("overloaded", "Claude is very busy right now. Wait a minute");
    if (error.status >= 500) return failure("claude_down", "Claude's service is having problems");
    return failure("bad_request", "Claude didn't accept the request", false);
  }
  if (error instanceof SyntaxError || error instanceof z.ZodError) {
    return failure("wrong_format", "its answer came back in a form the app couldn't read");
  }
  if (error instanceof Error && error.message.startsWith("Missing environment variable")) {
    return failure("key_missing", "the API key hasn't been set up. Whoever manages the app needs to add it", false);
  }
  return failure("error", "of an unexpected fault in the app");
}

export const emptyAnswer = (section: string) => ({
  ok: false as const,
  ...failure("empty_section", "it left a section empty"),
  detail: `Claude left ${section} empty.`,
});
