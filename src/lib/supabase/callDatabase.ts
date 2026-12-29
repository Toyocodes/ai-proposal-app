import "server-only";
import { DatabaseError } from "@/lib/errors/DatabaseError";
import { createAdminClient } from "./adminClient";

/** Runs one of our database functions. Throws if it fails, in which case nothing was saved. */
export async function callDatabase<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await createAdminClient().rpc(name, args);
  if (error) throw new DatabaseError(`Database function ${name} failed`, error);
  return data as T;
}
