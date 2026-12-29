import "server-only";
import { explainFailure, technicalDetail } from "@/lib/errors/explainFailure";
import { errorResponse } from "./errorResponse";
import { RouteError } from "./RouteError";

type Options = {
  /** Completes "We couldn't ...", e.g. "save this section". */
  doing: string;
  /** What is still safe, e.g. "The old text is unchanged." */
  reassurance?: string;
  /** Set for routes that people can call without logging in, so technical errors stay private. */
  isPublic?: boolean;
};

/** Wraps an API route so every failure says what went wrong and why, and unexpected ones are logged. */
export function apiRoute<Args extends unknown[]>(
  { doing, reassurance, isPublic }: Options,
  handler: (request: Request, ...args: Args) => Promise<Response>,
) {
  return async (request: Request, ...args: Args): Promise<Response> => {
    try {
      return await handler(request, ...args);
    } catch (error) {
      if (error instanceof RouteError) {
        return errorResponse(error.status, error.code, error.message, error.canRetry, isPublic ? undefined : error.detail);
      }
      console.error(`[api] ${request.method} ${new URL(request.url).pathname} failed`, error);
      const message = [`We couldn't ${doing} because ${explainFailure(error)}.`, reassurance].filter(Boolean).join(" ");
      return errorResponse(500, "unexpected", message, true, isPublic ? undefined : technicalDetail(error));
    }
  };
}
