import { DatabaseError } from "@/lib/errors/DatabaseError";
import { explainFailure } from "@/lib/errors/explainFailure";
import { createAdminClient } from "@/lib/supabase/adminClient";

/** Lets the "page didn't load" screen say why. Public, so it gives a plain reason and nothing technical. */
export async function GET() {
  try {
    const { error } = await createAdminClient().from("profiles").select("id").limit(1);
    if (error) throw new DatabaseError("Status check failed", error);
    return Response.json({ reason: null });
  } catch (error) {
    console.error("[status] check failed", error);
    return Response.json({ reason: explainFailure(error) });
  }
}
