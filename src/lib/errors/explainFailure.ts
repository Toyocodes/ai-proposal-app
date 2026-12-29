import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { DatabaseError } from "./DatabaseError";

function explainDatabase({ code, message }: DatabaseError): string {
  if (code === "PGRST202" || code === "42P01" || code === "42703" || code === "PGRST204" || code === "PGRST205") {
    return "the database is missing an update. Whoever manages the app needs to run the latest migration";
  }
  if (code === "42501" || code === "PGRST301" || /invalid api key|JWT/i.test(message)) {
    return "the database refused the app's access. Whoever manages the app needs to check its keys";
  }
  if (code.startsWith("23")) return "the database didn't accept one of the values";
  if (code === "57014") return "the database took too long to answer";
  if (/fetch failed|network|ECONN|ENOTFOUND|timeout/i.test(message)) return "the database can't be reached right now";
  return "the database reported a problem";
}

/** Finishes the sentence "We couldn't do this because ...", in words a non-technical person understands. */
export function explainFailure(error: unknown): string {
  if (error instanceof DatabaseError) return explainDatabase(error);
  if (isAuthRetryableFetchError(error)) return "the login service can't be reached right now";
  if (error instanceof Error && error.message.startsWith("Missing environment variable")) {
    return "a setting is missing on the server. Whoever manages the app needs to add it";
  }
  return "of an unexpected fault in the app";
}

export function technicalDetail(error: unknown): string {
  return (error instanceof Error ? `${error.name}: ${error.message}` : String(error)).slice(0, 2000);
}
