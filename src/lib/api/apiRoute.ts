import "server-only";
import { errorResponse } from "./errorResponse";
import { RouteError } from "./RouteError";

/** Wraps an API route so every failure has the standard shape and unexpected ones are logged. */
export function apiRoute<Args extends unknown[]>(handler: (request: Request, ...args: Args) => Promise<Response>) {
  return async (request: Request, ...args: Args): Promise<Response> => {
    try {
      return await handler(request, ...args);
    } catch (error) {
      if (error instanceof RouteError) {
        return errorResponse(error.status, error.code, error.message, error.canRetry);
      }
      console.error(`[api] ${request.method} ${new URL(request.url).pathname} failed`, error);
      return errorResponse(500, "unexpected", "Something went wrong on our side. Please try again.", true);
    }
  };
}
