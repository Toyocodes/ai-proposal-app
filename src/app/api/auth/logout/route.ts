import { apiRoute } from "@/lib/api/apiRoute";
import { createSessionClient } from "@/lib/supabase/sessionClient";

/** Ends the session on this device only, because several people can share a demo account. */
export const POST = apiRoute(async () => {
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw error;
  return Response.json({ ok: true });
});
