import type { ApiErrorBody } from "@/types/api";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly canRetry: boolean,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
  if (body?.error) {
    return new ApiError(response.status, body.error.code, body.error.message, body.error.canRetry);
  }
  return new ApiError(response.status, "unexpected", "Something went wrong. Please try again.", true);
}

/** Calls one of our API routes and turns any failure into an ApiError with a readable message. */
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(path, init);
  } catch {
    throw new ApiError(0, "offline", "We couldn't reach the app. Check your connection and try again.", true);
  }
  if (!response.ok) throw await toApiError(response);
  return response;
}

export async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await apiFetch(path, init);
  return (await response.json()) as T;
}
