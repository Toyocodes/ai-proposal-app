import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { errorResponse } from "@/lib/api/errorResponse";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** The site is public, so the test tools need a key. Returns an error response, or null if allowed. */
export function requireSetupKey(request: Request): Response | null {
  const expected = process.env.SETUP_CHECK_KEY?.trim();
  if (!expected) {
    return errorResponse(503, "setup_key_missing", "SETUP_CHECK_KEY isn't set on the server yet.");
  }
  const given = request.headers.get("x-setup-key")?.trim() ?? "";
  if (!timingSafeEqual(digest(given), digest(expected))) {
    return errorResponse(403, "wrong_setup_key", "That setup key isn't right.");
  }
  return null;
}
