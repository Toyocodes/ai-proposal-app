import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DatabaseError } from "@/lib/errors/DatabaseError";
import type { ActivityEntry } from "@/types/proposal";

const ACTIVITY_SHOWN = 50;

/** The latest steps, newest first. */
export async function loadActivity(supabase: SupabaseClient, proposalId: string): Promise<ActivityEntry[]> {
  const { data, error } = await supabase
    .from("activity_log")
    .select("id, message, actor_name, level, error_detail, created_at")
    .eq("proposal_id", proposalId)
    .order("id", { ascending: false })
    .limit(ACTIVITY_SHOWN);
  if (error) throw new DatabaseError("Reading the activity failed", error);
  return data.map((row) => ({
    id: row.id,
    message: row.message,
    actorName: row.actor_name,
    level: row.level,
    detail: row.error_detail,
    at: row.created_at,
  }));
}
