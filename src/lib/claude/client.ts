import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { requireEnv } from "@/lib/env/requireEnv";

export const CLAUDE_MODEL = "claude-sonnet-5-5";

/** At most one automatic retry, and only for temporary errors, to protect the shared budget. */
export function createClaudeClient() {
  return new Anthropic({ apiKey: requireEnv("ANTHROPIC_API_KEY"), maxRetries: 1, timeout: 100_000 });
}
