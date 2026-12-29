import type { ApiErrorBody } from "@/types/api";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly canRetry: boolean,
    readonly detail?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  const text = await response.text().catch(() => "");
  try {
    const { error } = JSON.parse(text) as ApiErrorBody;
    return new ApiError(response.status, error.code, error.message, error.canRetry, error.detail);
  } catch {
    // The app didn't answer in its own words, so the hosting service stopped it first.
    const tookTooLong = response.status === 504 || response.status === 408;
    const message = tookTooLong
      ? "The server took too long to answer, so this may not have finished. Reload the page to check before trying again."
      : "The server stopped before it could answer, so this may not have finished. Reload the page to check before trying again.";
    return new ApiError(response.status, "no_answer", message, false, `HTTP ${response.status}: ${text.slice(0, 300)}`);
  }
}

/** Calls one of our API routes and turns any failure into an ApiError with a readable message. */
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(path, init);
  } catch (error) {
    const message = "We couldn't reach the app because the connection dropped. Check your internet and try again.";
    throw new ApiError(0, "offline", message, true, String(error));
  }
  if (!response.ok) throw await toApiError(response);
  return response;
}

export async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await apiFetch(path, init);
  return (await response.json()) as T;
}
