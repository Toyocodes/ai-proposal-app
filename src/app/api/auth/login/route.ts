import { z } from "zod";
import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { logIn } from "@/lib/auth/logIn";
import { HOME_FOR_ROLE } from "@/lib/auth/roles";

const loginSchema = z.object({
  email: z.string("Enter your work email.").trim().min(1, "Enter your work email.").max(254, "That email is too long."),
  password: z.string("Enter your password.").min(1, "Enter your password.").max(200, "That password is too long."),
});

export const POST = apiRoute({ doing: "log you in", isPublic: true }, async (request) => {
  const { email, password } = await readBody(request, loginSchema);
  const user = await logIn(email, password);
  return Response.json({ home: HOME_FOR_ROLE[user.role] });
});
