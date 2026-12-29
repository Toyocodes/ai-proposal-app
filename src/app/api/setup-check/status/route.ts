import { listSettings } from "@/lib/setup-check/settings";
import { requireSetupKey } from "@/lib/setup-check/requireSetupKey";

export async function POST(request: Request) {
  const refused = requireSetupKey(request);
  if (refused) return refused;
  return Response.json({ settings: listSettings() });
}
