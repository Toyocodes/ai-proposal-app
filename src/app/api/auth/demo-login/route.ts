import { z } from "zod";
import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { RouteError } from "@/lib/api/RouteError";
import { logIn } from "@/lib/auth/logIn";
import { HOME_FOR_ROLE } from "@/lib/auth/roles";
import { requireEnv } from "@/lib/env/requireEnv";
import { ROLES, type Role } from "@/types/user";

const EMAIL_SETTING: Record<Role, string> = {
  salesperson: "DEMO_SALESPERSON_EMAIL",
  manager: "DEMO_MANAGER_EMAIL",
  admin: "DEMO_ADMIN_EMAIL",
};

const demoSchema = z.object({ role: z.enum(ROLES, "Choose a demo account.") });

/** The demo password stays on the server. The browser only says which role it wants. */
export const POST = apiRoute(async (request) => {
  const { role } = await readBody(request, demoSchema);
  try {
    const user = await logIn(requireEnv(EMAIL_SETTING[role]), requireEnv("DEMO_PASSWORD"));
    return Response.json({ home: HOME_FOR_ROLE[user.role] });
  } catch (error) {
    console.error(`[auth] demo login as ${role} failed`, error);
    throw new RouteError(503, "demo_unavailable", "Demo login isn't available right now. Please try again.", true);
  }
});
