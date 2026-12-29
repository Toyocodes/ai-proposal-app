import "server-only";
import type { ApiErrorBody } from "@/types/api";

export function errorResponse(status: number, code: string, message: string, canRetry = false, detail?: string) {
  const body: ApiErrorBody = { error: { code, message, canRetry, detail } };
  return Response.json(body, { status });
}
