import "server-only";
import type { z } from "zod";
import { RouteError } from "./RouteError";

/** Reads and checks a JSON body. The schema's own messages are shown to the person. */
export async function readBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  const body: unknown = await request.json().catch(() => null);
  const result = schema.safeParse(body);
  if (result.success) return result.data;
  throw new RouteError(400, "invalid_input", result.error.issues[0]?.message ?? "Check the form and try again.");
}
