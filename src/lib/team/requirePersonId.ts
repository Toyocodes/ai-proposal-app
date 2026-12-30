import "server-only";
import { z } from "zod";
import { throwIfRefused } from "./refusals";

/** An id that isn't even the right shape gets the same answer as a person who doesn't exist. */
export function requirePersonId(id: string): string {
  if (!z.uuid().safeParse(id).success) throwIfRefused({ error: "person_not_found" });
  return id;
}
