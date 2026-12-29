import "server-only";
import type { ApiErrorBody } from "@/types/api";

export function errorResponse(status: number, code: string, message: string, canRetry = false) {
  const body: ApiErrorBody = { error: { code, message, canRetry } };
  return Response.json(body, { status });
}
